import { NextResponse } from 'next/server';
import { getActor, setSessionCookie } from '@/lib/auth';
import { db } from '@/lib/db';
import { serialize } from '@/lib/serialize';
export const dynamic = 'force-dynamic';

function canSee(actorKey: string, g: any) { return g.isPublic || g.ownerId === actorKey; }

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const actor = getActor();
  const g = db.getGeneration(params.id);
  if (!g || !canSee(actor.key, g)) return NextResponse.json({ error: 'Image not found. It may be private or deleted.' }, { status: 404 });
  const res = NextResponse.json({ image: serialize(g, actor.key), fullPrompt: g.fullPrompt });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const actor = getActor();
  const g = db.getGeneration(params.id);
  if (!g) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
  if (g.ownerId !== actor.key) return NextResponse.json({ error: 'Only the owner can change this image.' }, { status: 403 });
  let body: any; try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (typeof body.isPublic === 'boolean') { g.isPublic = body.isPublic; db.generations(); }
  const { saveNow } = await import('@/lib/db'); saveNow();
  return NextResponse.json({ image: serialize(g, actor.key) });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const actor = getActor();
  const g = db.getGeneration(params.id);
  if (!g) return NextResponse.json({ error: 'Image not found.' }, { status: 404 });
  if (g.ownerId !== actor.key) return NextResponse.json({ error: 'Only the owner can delete this image.' }, { status: 403 });
  db.removeGeneration(g.id);
  return NextResponse.json({ ok: true });
}
