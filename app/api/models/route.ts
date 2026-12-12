import { NextResponse } from 'next/server';
import { listProviders, providerConfigured, getProvider } from '@/lib/providers';
export const dynamic = 'force-dynamic';
export async function GET() {
  return NextResponse.json({
    activeProvider: getProvider().id,
    providers: listProviders().map((p) => ({ ...p, configured: providerConfigured(p.id) })),
  });
}
