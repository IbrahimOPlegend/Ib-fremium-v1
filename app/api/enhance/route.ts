import { NextResponse } from 'next/server';
import { getActor, setSessionCookie } from '@/lib/auth';
import { enhancePrompt } from '@/lib/enhance';
import { checkPrompt, cleanText } from '@/lib/safety';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { STYLES } from '@/lib/constants';
export const dynamic = 'force-dynamic'; export const maxDuration = 60;

export async function POST(req: Request) {
  const actor = getActor();
  const rl = rateLimit(`enhance:${clientIp(req)}:${actor.key}`);
  if (!rl.ok) return NextResponse.json({ error: rl.message }, { status: 429 });
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  const prompt = cleanText(String(body.prompt || ''), 1200);
  const chk = checkPrompt(prompt);
  if (!chk.ok) return NextResponse.json({ error: chk.message }, { status: 400 });
  const style = STYLES.some((s) => s.key === body.style) ? body.style : 'digital';
  const { enhanced, source } = await enhancePrompt(prompt, style);
  const res = NextResponse.json({ enhanced, source });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}
