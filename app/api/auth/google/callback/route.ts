import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { loginAs, newUserId, avatarColorFor, migrateAnonToUser } from '@/lib/auth';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const fail = (msg: string) => NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(msg)}`);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expected = cookies().get('ibai_goauth_state')?.value;
  if (!code || !state || !expected || state !== expected) return fail('Google sign-in expired or was cancelled. Please try again.');
  const clientId = process.env.GOOGLE_CLIENT_ID, clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return fail('Google sign-in is not configured on this server.');
  try {
    const tokRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: `${origin}/api/auth/google/callback`, grant_type: 'authorization_code' }),
    });
    if (!tokRes.ok) return fail('Could not complete Google sign-in. Please try again.');
    const tok: any = await tokRes.json();
    const infoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: `Bearer ${tok.access_token}` } });
    if (!infoRes.ok) return fail('Could not read your Google profile. Please try again.');
    const info: any = await infoRes.json();
    if (!info.sub || !info.email) return fail('Google did not return an email address.');

    // Which anon generations belong to the current browser session? capture before loginAs
    const anonTok = cookies().get('ibai_session')?.value;
    const anonKey = anonTok ? `anon:${anonTok}` : null;

    let user = db.getUserByGoogle(info.sub) || db.getUserByEmail(info.email);
    if (!user) {
      user = {
        id: newUserId(), name: String(info.name || info.email.split('@')[0]).slice(0, 60),
        email: info.email.toLowerCase(), passwordHash: null, avatarColor: avatarColorFor(info.email),
        googleSub: info.sub, defaultAspect: '1:1', defaultStyle: 'digital', defaultQuality: 'high', defaultPublic: true, createdAt: Date.now(),
      };
      db.addUser(user);
    } else if (!user.googleSub) {
      user.googleSub = info.sub; db.updateUser(user.id, { googleSub: info.sub });
    }
    loginAs(user.id);
    if (anonKey) migrateAnonToUser(anonKey, user.id);
    const res = NextResponse.redirect(`${origin}/?welcome=1`);
    res.cookies.delete('ibai_goauth_state');
    return res;
  } catch {
    return fail('Google sign-in failed unexpectedly. Please try email sign-in.');
  }
}
