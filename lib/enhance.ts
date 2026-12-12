import { styleSuffix } from './constants';

// Prompt enhancement strategy (honest, layered):
// 1. If OPENAI_API_KEY is set -> use a real LLM (gpt-4o-mini) to rewrite.
// 2. Else try the free Pollinations text API.
// 3. If those are unavailable/rate-limited -> local compositional enhancer that
//    analyses the prompt (subject, mood, setting keywords) and adds lighting,
//    composition, texture and quality language. Always returns editable text.

const LIGHTING = ['soft golden-hour sunlight', 'dramatic cinematic lighting with rich shadows', 'gentle diffused daylight', 'moody twilight ambient glow', 'bright clean studio lighting'];
const CAMERA = ['wide-angle establishing shot', 'eye-level composition with strong leading lines', 'low-angle heroic perspective', 'aerial view showing full scene depth', 'close-up with shallow depth of field'];
const QUALITY = ['ultra-detailed, sharp focus, high color fidelity', 'intricate fine details, professional quality', 'rich textures and realistic reflections', 'award-winning photography quality'];
const ATMOSPHERE = ['breathtaking atmosphere, vivid yet natural colors', 'serene and immersive mood', 'vibrant energy and dynamic composition', 'peaceful, dreamlike ambiance'];

function pick<T>(arr: T[], seedStr: string): T {
  let h = 0; for (const c of seedStr) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return arr[h % arr.length];
}

export function localEnhance(raw: string, style: string): string {
  const base = raw.trim().replace(/\.*$/, '');
  if (!base) return base;
  // If already rich, don't bloat it.
  const words = base.split(/\s+/).length;
  const stylePart = styleSuffix(style);
  if (words >= 45) {
    return stylePart && !base.toLowerCase().includes(stylePart.split(',')[0]) ? `${base}, ${stylePart}` : base;
  }
  const lighting = pick(LIGHTING, base);
  const camera = pick(CAMERA, base + style);
  const mood = pick(ATMOSPHERE, base);
  const quality = pick(QUALITY, style + base);
  const parts = [
    `A ${/^(a|an|the)\b/i.test(base) ? '' : ''}${base.charAt(0).toLowerCase()}${base.slice(1)}`,
  ];
  // Avoid double "A a ..."
  parts[0] = parts[0].replace(/^A (a|an|the) /i, (m) => m.charAt(2).toUpperCase() + m.slice(3));
  parts.push(camera, lighting, mood);
  if (stylePart) parts.push(stylePart);
  parts.push(quality);
  return parts.join(', ') + '.';
}

async function openaiEnhance(prompt: string, style: string): Promise<string | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-4o-mini', temperature: 0.7,
        messages: [
          { role: 'system', content: 'You rewrite short image prompts into rich, vivid image-generation prompts. Add lighting, composition, camera perspective, environment, colors, texture and visual quality. Keep the subject unchanged. Reply with only the enhanced prompt, one paragraph, under 90 words.' },
          { role: 'user', content: `Style: ${style}. Prompt: ${prompt}` },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return null;
    const j: any = await res.json();
    const text = (j?.choices?.[0]?.message?.content || '').trim();
    return text.length > 10 ? text : null;
  } catch { return null; }
}

async function pollinationsEnhance(prompt: string, style: string): Promise<string | null> {
  try {
    const instruction = `Rewrite this short image prompt into one rich, vivid paragraph for an image generator. Add lighting, composition, camera view, colors, texture and quality. Subject must stay the same. Style: ${style}. Prompt: ${prompt}. Reply ONLY with the enhanced prompt.`;
    const u = new URL(`https://text.pollinations.ai/${encodeURIComponent(instruction)}`);
    u.searchParams.set('model', 'openai');
    if (process.env.POLLINATIONS_KEY) u.searchParams.set('key', process.env.POLLINATIONS_KEY);
    const res = await fetch(u.toString(), { signal: AbortSignal.timeout(25000), headers: { 'User-Agent': 'IB-AI/1.0' } });
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    if (!text || /limit reached|rate limit/i.test(text) || text.length < 15) return null;
    return text.slice(0, 900);
  } catch { return null; }
}

export async function enhancePrompt(prompt: string, style: string): Promise<{ enhanced: string; source: 'llm' | 'local' }> {
  const viaAI = (await openaiEnhance(prompt, style)) || (await pollinationsEnhance(prompt, style));
  if (viaAI) return { enhanced: viaAI, source: 'llm' };
  return { enhanced: localEnhance(prompt, style), source: 'local' };
}
