import { NextResponse } from 'next/server';
import { getActor, hashPassword, loginAs, publicUser, newUserId, avatarColorFor, migrateAnonToUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { cleanText } from '@/lib/safety';
import { rateLimit, clientIp } from '@/lib/ratelimit';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const actor = getActor();
  const rl = rateLimit(`auth:${clientIp(req)}`);
  if (!rl.ok) return NextResponse.json({ error: rl.message }, { status: 429 });
  let body: any; try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const name = cleanText(String(body.name || ''), 60);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
  if (db.getUserByEmail(email)) return NextResponse.json({ error: 'An account with this email already exists. Try logging in.' }, { status: 409 });
  const user = {
    id: newUserId(), name, email, passwordHash: hashPassword(password),
    avatarColor: avatarColorFor(email), googleSub: null,
    defaultAspect: '1:1', defaultStyle: 'digital', defaultQuality: 'high', defaultPublic: true,
    createdAt: Date.now(),
  };
  db.addUser(user);
  const anonKey = actor.key;
  loginAs(user.id);
  if (anonKey.startsWith('anon:')) migrateAnonToUser(anonKey, user.id);
  return NextResponse.json({ user: publicUser(user) });
}
