// Modular AI provider layer.
// Switch providers with AI_PROVIDER=pollinations|huggingface|openai
// Add a new provider by implementing ImageProvider and registering it here —
// the rest of the app never changes.

export interface GenerateImageInput {
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  seed: number;
  model?: string;
}
export interface ImageProvider {
  id: string;
  label: string;
  /** model ids the UI may offer */
  models: { id: string; label: string; note?: string }[];
  generate(input: GenerateImageInput): Promise<Buffer>;
}

export class ProviderError extends Error {
  status: number;
  constructor(message: string, status = 502) { super(message); this.status = status; }
}

async function fetchWithTimeout(url: string, init: RequestInit, ms = 120_000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctrl.signal }); }
  catch (e: any) {
    if (e?.name === 'AbortError') throw new ProviderError('The image model took too long to respond. Please try again — a simpler prompt or Standard quality is usually faster.', 504);
    throw new ProviderError('Could not reach the image model. Check your connection and try again.', 502);
  } finally { clearTimeout(t); }
}

/** Pollinations — free, no API key required. https://pollinations.ai */
const pollinations: ImageProvider = {
  id: 'pollinations',
  label: 'Pollinations (Free)',
  models: [
    { id: 'flux', label: 'FLUX.1 Schnell', note: 'Free · fast · default' },
    { id: 'turbo', label: 'Turbo', note: 'Free · fastest' },
  ],
  async generate({ prompt, width, height, seed, model }) {
    const u = new URL(`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`);
    u.searchParams.set('width', String(width));
    u.searchParams.set('height', String(height));
    u.searchParams.set('seed', String(seed));
    u.searchParams.set('model', model || 'flux');
    u.searchParams.set('nologo', 'true');
    if (process.env.POLLINATIONS_KEY) u.searchParams.set('key', process.env.POLLINATIONS_KEY);
    // Pollinations' free anonymous tier allows ~1 image / 45s per IP and answers
    // 402 FREE_LIMIT with a "Retry after Ns" hint. Respect it with backoff
    // instead of failing the user's generation.
    let lastStatus = 502;
    for (let attempt = 0; attempt < 5; attempt++) {
      const res = await fetchWithTimeout(u.toString(), { headers: { 'User-Agent': 'IB-AI/1.0' } });
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 1000) throw new ProviderError('The image model returned an empty result. Please try again.', 502);
        return buf;
      }
      lastStatus = res.status;
      const body = await res.text().catch(() => '');
      const retryAfter = Number((body.match(/Retry after (\d+)s/i) || [])[1] || 0);
      const retryable = [402, 429, 500, 502, 503, 504].includes(res.status);
      if (!retryable || attempt === 4) break;
      const waitMs = Math.min(55_000, Math.max(2_000, (retryAfter ? retryAfter + 1 : 4 + attempt * 6) * 1000));
      await new Promise((r) => setTimeout(r, waitMs));
    }
    if (lastStatus === 402 || lastStatus === 429) {
      throw new ProviderError('The free image model is rate-limiting right now (free tier: about 1 image every 45 seconds). IB AI retried automatically — please wait ~1 minute and try again, or an operator can add a free POLLINATIONS_KEY to raise the limit instantly.', 429);
    }
    throw new ProviderError(`Image provider is busy right now (HTTP ${lastStatus}). Please wait a moment and try again.`, lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502);
  },
};

/** Hugging Face Inference API — needs HF_TOKEN (free tier). FLUX.1-schnell. */
const huggingface: ImageProvider = {
  id: 'huggingface',
  label: 'Hugging Face',
  models: [
    { id: 'black-forest-labs/FLUX.1-schnell', label: 'FLUX.1 Schnell (HF)', note: 'Needs HF_TOKEN' },
    { id: 'black-forest-labs/FLUX.1-dev', label: 'FLUX.1 Dev (HF)', note: 'Needs HF_TOKEN · slower' },
  ],
  async generate({ prompt, negativePrompt, width, height, seed, model }) {
    const token = process.env.HF_TOKEN;
    if (!token) throw new ProviderError('Hugging Face provider is selected but HF_TOKEN is not configured on the server. Set AI_PROVIDER=pollinations to run free without a key.', 503);
    const modelId = model || 'black-forest-labs/FLUX.1-schnell';
    const res = await fetchWithTimeout(`https://api-inference.huggingface.co/models/${modelId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'x-wait-for-model': 'true' },
      body: JSON.stringify({ inputs: prompt, parameters: { negative_prompt: negativePrompt || '', width, height, seed, num_inference_steps: 4 } }),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new ProviderError(`Hugging Face returned HTTP ${res.status}. ${txt.slice(0, 200)}`, 502);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000) throw new ProviderError('Hugging Face returned an empty image.', 502);
    return buf;
  },
};

/** OpenAI — needs OPENAI_API_KEY (paid, per-image billing by OpenAI). */
const openai: ImageProvider = {
  id: 'openai',
  label: 'OpenAI',
  models: [
    { id: 'gpt-image-1', label: 'GPT Image 1', note: 'Paid · needs OPENAI_API_KEY' },
  ],
  async generate({ prompt, width, height, model }) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new ProviderError('OpenAI provider is selected but OPENAI_API_KEY is not configured on the server.', 503);
    const size = width >= height ? (width >= 1200 ? '1536x1024' : '1024x1024') : '1024x1536';
    const res = await fetchWithTimeout('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: model || 'gpt-image-1', prompt, size, n: 1 }),
    });
    if (!res.ok) {
      const j: any = await res.json().catch(() => ({}));
      throw new ProviderError(`OpenAI images: ${j?.error?.message || `HTTP ${res.status}`}`, 502);
    }
    const j: any = await res.json();
    const b64 = j?.data?.[0]?.b64_json;
    if (!b64) throw new ProviderError('OpenAI returned no image data.', 502);
    return Buffer.from(b64, 'base64');
  },
};

const PROVIDERS: Record<string, ImageProvider> = { pollinations, huggingface, openai };

export function getProvider(id?: string): ImageProvider {
  const want = (id || process.env.AI_PROVIDER || 'pollinations').toLowerCase();
  return PROVIDERS[want] || pollinations;
}
export function listProviders() {
  return Object.values(PROVIDERS).map((p) => ({ id: p.id, label: p.label, models: p.models }));
}
export function defaultModelFor(providerId: string): string {
  const p = getProvider(providerId);
  return p.models[0]?.id || 'flux';
}
export function isModelAllowed(providerId: string, model?: string): boolean {
  if (!model) return true;
  return getProvider(providerId).models.some((m) => m.id === model);
}
export function providerConfigured(id: string): boolean {
  if (id === 'pollinations') return true;
  if (id === 'huggingface') return !!process.env.HF_TOKEN;
  if (id === 'openai') return !!process.env.OPENAI_API_KEY;
  return false;
}
