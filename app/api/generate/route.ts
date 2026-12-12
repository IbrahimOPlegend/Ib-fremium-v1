import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getActor, setSessionCookie, actorName } from '@/lib/auth';
import { checkPrompt, cleanText } from '@/lib/safety';
import { rateLimit, clientIp } from '@/lib/ratelimit';
import { ASPECTS, QUALITIES, STYLES, styleSuffix, dimensionsFor } from '@/lib/constants';
import { getProvider, listProviders, defaultModelFor, ProviderError } from '@/lib/providers';
import { db, newId, randomSeed, imageDir, ensureDirs } from '@/lib/db';
import { guessCategory } from '@/lib/suggestions';
import { serialize } from '@/lib/serialize';
import type { GenerationRecord } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

function detectExt(buf: Buffer): string {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50) return '.png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8) return '.jpg';
  if (buf.length >= 4 && buf.toString('ascii', 0, 4) === 'RIFF') return '.webp';
  return '.jpg';
}
function providerForModel(model?: string) {
  if (model) {
    const found = listProviders().find((p) => p.models.some((m) => m.id === model));
    if (found) return getProvider(found.id);
  }
  return getProvider();
}

export async function POST(req: Request) {
  const actor = getActor();
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }

  const prompt = cleanText(String(body.prompt || ''), 1200);
  const chk = checkPrompt(prompt);
  if (!chk.ok) return NextResponse.json({ error: chk.message }, { status: 400 });

  const aspect = ASPECTS.some((a) => a.key === body.aspect) ? body.aspect : '1:1';
  const quality = QUALITIES.some((q) => q.key === body.quality) ? body.quality : 'high';
  const style = STYLES.some((s) => s.key === body.style) ? body.style : 'digital';
  const count = [1, 2, 4].includes(parseInt(body.count)) ? parseInt(body.count) : 1;
  const negativePrompt = cleanText(String(body.negativePrompt || ''), 400);
  const baseSeed = body.seed === null || body.seed === undefined || body.seed === '' ? randomSeed() : Math.abs(parseInt(body.seed)) || 0;
  const isPublic = body.isPublic === false ? false : body.isPublic === true ? true : (actor.user?.defaultPublic ?? true);

  const rl = rateLimit(`gen:${clientIp(req)}:${actor.key}`);
  if (!rl.ok) return NextResponse.json({ error: rl.message, retryAfter: rl.retryAfterSec }, { status: 429, headers: rl.retryAfterSec ? { 'Retry-After': String(rl.retryAfterSec) } : {} });

  const provider = providerForModel(body.model ? String(body.model) : undefined);
  const model = body.model && provider.models.some((m) => m.id === body.model) ? String(body.model) : defaultModelFor(provider.id);
  const { width, height } = dimensionsFor(aspect, quality);
  const suffix = styleSuffix(style);
  let fullPrompt = prompt;
  if (suffix) fullPrompt += `, ${suffix}`;
  // Negative prompts: native for HF; Pollinations/FLUX understand "avoid ..." phrasing.
  if (negativePrompt) fullPrompt += provider.id === 'huggingface' ? '' : `, avoid ${negativePrompt}`;

  ensureDirs();
  // Generate sequentially: free providers (Pollinations: ~1 img/45s per IP)
  // throttle parallel bursts, and sequential retries succeed far more reliably.
  const ok: GenerationRecord[] = [];
  let firstError: ProviderError | null = null;
  for (let i = 0; i < count; i++) {
    try {
      const seed = (baseSeed + i) >>> 0;
      const buf = await provider.generate({ prompt: fullPrompt, negativePrompt, width, height, seed, model });
      const id = newId('img_');
      const ext = detectExt(buf);
      const file = `${id}${ext}`;
      fs.writeFileSync(path.join(imageDir(), file), buf);
      const rec: GenerationRecord = {
        id, prompt, fullPrompt, style, aspect, quality, seed, model, provider: provider.id,
        ownerId: actor.key, ownerName: actorName(actor), isPublic,
        category: cleanText(String(body.category || ''), 60) || guessCategory(prompt, style),
        likes: 0, likedBy: [], width, height, file, createdAt: Date.now(),
      };
      db.addGeneration(rec);
      ok.push(rec);
    } catch (e: any) {
      if (!firstError) firstError = e instanceof ProviderError ? e : new ProviderError('Image generation failed. Please try again.');
      // If the provider is hard rate-limiting, further images will too — stop to save time.
      if (firstError.status === 429 || firstError.status === 503) break;
    }
  }
  if (!ok.length) {
    return NextResponse.json({ error: firstError?.message || 'Image generation failed. Please try again.' }, { status: firstError?.status && firstError.status >= 400 && firstError.status < 600 ? firstError.status : 502 });
  }
  const res = NextResponse.json({ images: ok.map((g) => serialize(g, actor.key)), provider: provider.id, model, partial: ok.length < count });
  if (actor.isNewSession) setSessionCookie(actor.sessionToken);
  return res;
}
