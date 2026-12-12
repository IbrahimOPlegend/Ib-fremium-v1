import { NextResponse } from 'next/server';
import { getActor, setSessionCookie } from '@/lib/auth';
import { db, saveNow } from '@/lib/db';
import { serialize } from '@/lib/serialize';
export const dynamic = 'force-dynamic';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const actor = getActor();
  const g = db.getGeneration(params.id);
  if (!g || (!g.isPublic && g.ownerId !== actor.key)) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
  const idx = g.likedBy.indexOf(actor.key);
  if (idx >= 0) g.likedBy.splice(idx, 1); else g.likedBy.push(actor.key);
  g.likes = g.likedBy.length;
  saveNow();
  const res = NextResponse.json({ image: serialize(g, actor.key) });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}
