import { NextResponse } from 'next/server';
import { getActor, publicUser, setSessionCookie, clearSessionCookie } from '@/lib/auth';
import { db, saveNow } from '@/lib/db';
import { cleanText } from '@/lib/safety';
import { ASPECTS, QUALITIES, STYLES } from '@/lib/constants';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const actor = getActor();
  const url = new URL(req.url);
  if (url.searchParams.get('export') === '1') {
    if (!actor.user) return NextResponse.json({ error: 'Sign in to export your account data.' }, { status: 401 });
    const gens = db.generations().filter((g) => g.ownerId === actor.user!.id).map(({ file, likedBy, ...rest }) => rest);
    const body = JSON.stringify({ exportedAt: new Date().toISOString(), user: publicUser(actor.user), generations: gens }, null, 2);
    const res = new NextResponse(body, { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="ib-ai-my-data.json"' } });
    return res;
  }
  const mine = db.generations().filter((g) => g.ownerId === actor.key);
  const stats = {
    creations: mine.length,
    favorites: db.generations().filter((g) => g.likedBy.includes(actor.key)).length,
    likesReceived: mine.reduce((a, g) => a + g.likes, 0),
    publicCount: mine.filter((g) => g.isPublic).length,
  };
  const res = NextResponse.json({ user: publicUser(actor.user), isGuest: !actor.user, stats });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}

export async function PATCH(req: Request) {
  const actor = getActor();
  if (!actor.user) return NextResponse.json({ error: 'Sign in to update your profile. Guests can still generate images.' }, { status: 401 });
  let body: any; try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const patch: any = {};
  if (body.name !== undefined) { const n = cleanText(String(body.name), 60); if (n.length < 2) return NextResponse.json({ error: 'Name is too short.' }, { status: 400 }); patch.name = n; }
  if (body.defaultAspect !== undefined && ASPECTS.some((a) => a.key === body.defaultAspect)) patch.defaultAspect = body.defaultAspect;
  if (body.defaultStyle !== undefined && STYLES.some((s) => s.key === body.defaultStyle)) patch.defaultStyle = body.defaultStyle;
  if (body.defaultQuality !== undefined && QUALITIES.some((q) => q.key === body.defaultQuality)) patch.defaultQuality = body.defaultQuality;
  if (typeof body.defaultPublic === 'boolean') patch.defaultPublic = body.defaultPublic;
  const updated = db.updateUser(actor.user.id, patch);
  // keep ownerName in sync on creations
  if (patch.name) { for (const g of db.generations()) if (g.ownerId === actor.user!.id) g.ownerName = patch.name; saveNow(); }
  return NextResponse.json({ user: publicUser(updated) });
}

export async function DELETE(req: Request) {
  const actor = getActor();
  if (!actor.user) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  let body: any = {}; try { body = await req.json(); } catch {}
  if (body.confirm !== 'DELETE') return NextResponse.json({ error: 'Type DELETE to confirm account deletion.' }, { status: 400 });
  db.deleteUser(actor.user.id);
  clearSessionCookie();
  return NextResponse.json({ ok: true });
}
