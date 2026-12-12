import { NextResponse } from 'next/server';
import { getProvider, providerConfigured } from '@/lib/providers';
import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  const p = getProvider();
  return NextResponse.json({ ok: true, app: 'IB AI', provider: p.id, providerConfigured: providerConfigured(p.id), generations: db.generations().length, users: db.users().length, time: new Date().toISOString() });
}
