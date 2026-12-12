import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { COOKIE, clearSessionCookie } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST() {
  const token = cookies().get(COOKIE)?.value;
  if (token) db.removeSession(token);
  clearSessionCookie();
  return NextResponse.json({ ok: true });
}
