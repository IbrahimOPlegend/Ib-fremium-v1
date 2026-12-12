import { NextResponse } from 'next/server';
import { getActor, verifyPassword, loginAs, publicUser, migrateAnonToUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { rateLimit, clientIp } from '@/lib/ratelimit';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const actor = getActor();
  const rl = rateLimit(`login:${clientIp(req)}`);
  if (!rl.ok) return NextResponse.json({ error: rl.message }, { status: 429 });
  let body: any; try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const user = db.getUserByEmail(email);
  if (!user) return NextResponse.json({ error: 'No account found for this email. Did you sign up with Google?' }, { status: 401 });
  if (!user.passwordHash) return NextResponse.json({ error: 'This account uses Google sign-in. Please continue with Google.' }, { status: 401 });
  if (!verifyPassword(password, user.passwordHash)) return NextResponse.json({ error: 'Incorrect password. Please try again.' }, { status: 401 });
  const anonKey = actor.key;
  loginAs(user.id);
  if (anonKey.startsWith('anon:')) migrateAnonToUser(anonKey, user.id);
  return NextResponse.json({ user: publicUser(db.getUser(user.id)) });
}
