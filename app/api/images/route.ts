import { NextResponse } from 'next/server';
import { getActor, setSessionCookie } from '@/lib/auth';
import { db } from '@/lib/db';
import { serialize } from '@/lib/serialize';
import { CATEGORIES } from '@/lib/constants';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const actor = getActor();
  const url = new URL(req.url);
  const scope = url.searchParams.get('scope') || 'public'; // public | mine | favorites | all-mine-likes
  const q = (url.searchParams.get('q') || '').toLowerCase().trim();
  const category = url.searchParams.get('category') || '';
  const sort = url.searchParams.get('sort') || 'recent';
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '48') || 48));
  const offset = Math.max(0, parseInt(url.searchParams.get('offset') || '0') || 0);

  let list = [...db.generations()];
  if (scope === 'mine') list = list.filter((g) => g.ownerId === actor.key);
  else if (scope === 'favorites') list = list.filter((g) => g.likedBy.includes(actor.key));
  else list = list.filter((g) => g.isPublic || g.ownerId === actor.key);

  if (category && CATEGORIES.includes(category)) list = list.filter((g) => g.category === category);
  if (q) list = list.filter((g) => g.prompt.toLowerCase().includes(q) || g.category.toLowerCase().includes(q) || g.ownerName.toLowerCase().includes(q));
  if (sort === 'popular') list.sort((a, b) => b.likes - a.likes || b.createdAt - a.createdAt);
  else list.sort((a, b) => b.createdAt - a.createdAt);

  const total = list.length;
  const page = list.slice(offset, offset + limit);
  const res = NextResponse.json({ images: page.map((g) => serialize(g, actor.key)), total, hasMore: offset + limit < total });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}
