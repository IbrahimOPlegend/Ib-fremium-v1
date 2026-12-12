'use client';
import { useEffect, useRef, useState } from 'react';
import { ASPECTS, QUALITIES, STYLES, dimensionsFor } from '@/lib/constants';
import { SUGGESTIONS, previewUrl, surprisePrompt, type Suggestion } from '@/lib/suggestions';
import { useToast } from './Toast';
import ImageCard, { type Img } from './ImageCard';
import Lightbox from './Lightbox';
import { CATEGORIES } from '@/lib/constants';

interface ModelOpt { id: string; label: string; note?: string }
interface ProviderOpt { id: string; label: string; configured: boolean; models: ModelOpt[] }

const countOptions = [1, 2, 4];

export default function GenerateStudio() {
  const toast = useToast();
  const [prompt, setPrompt] = useState('');
  const [aspect, setAspect] = useState('1:1');
  const [quality, setQuality] = useState('high');
  const [style, setStyle] = useState('digital');
  const [count, setCount] = useState(1);
  const [negative, setNegative] = useState('');
  const [seed, setSeed] = useState('');
  const [model, setModel] = useState('flux');
  const [providers, setProviders] = useState<ProviderOpt[]>([]);
  const [isPublic, setIsPublic] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [results, setResults] = useState<Img[]>([]);
  const [recent, setRecent] = useState<Img[]>([]);
  const [preview, setPreview] = useState<Img | null>(null);
  const [cat, setCat] = useState('Trending');
  const [progressHint, setProgressHint] = useState(0);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const dims = dimensionsFor(aspect, quality);

  useEffect(() => {
    fetch('/api/models').then((r) => r.json()).then((j) => {
      setProviders(j.providers || []);
      const active = (j.providers || []).find((p: any) => p.id === j.activeProvider);
      if (active?.models?.[0]) setModel(active.models[0].id);
    }).catch(() => {});
    fetch('/api/images?scope=mine&limit=12').then((r) => r.json()).then((j) => setRecent(j.images || [])).catch(() => {});
    fetch('/api/auth/me').then((r) => r.json()).then((j) => {
      if (j.user) { setAspect(j.user.defaultAspect || '1:1'); setStyle(j.user.defaultStyle || 'digital'); setQuality(j.user.defaultQuality || 'high'); setIsPublic(j.user.defaultPublic !== false); }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!generating) return;
    setProgressHint(0);
    const hints = ['Warming up the image model…', 'Interpreting your imagination…', 'Painting pixels…', 'Adding the finishing details…', 'Almost there — free models can take 10–40s…'];
    let i = 0;
    const t = setInterval(() => { i = Math.min(hints.length - 1, i + 1); setProgressHint(i); }, 6000);
    return () => clearInterval(t);
  }, [generating]);

  function applySuggestion(s: Suggestion) {
    setPrompt(s.prompt); setStyle(s.style); setAspect(s.aspect);
    promptRef.current?.focus();
    promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('Prompt added — edit it or hit Generate.', 'info');
  }
  function surprise() {
    const s = surprisePrompt();
    setPrompt(s.prompt); setStyle(s.style);
    promptRef.current?.focus();
    toast('Surprise prompt rolled! 🎲', 'info');
  }

  async function enhance() {
    if (!prompt.trim()) { toast('Write a short description first, then enhance it.', 'error'); promptRef.current?.focus(); return; }
    setEnhancing(true);
    try {
      const r = await fetch('/api/enhance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, style }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Enhance failed');
      setPrompt(j.enhanced);
      toast(j.source === 'llm' ? 'Prompt enhanced by AI — feel free to edit it.' : 'Prompt enhanced locally — feel free to edit it.');
    } catch (e: any) { toast(e.message || 'Enhance failed. You can keep your prompt as-is.', 'error'); }
    finally { setEnhancing(false); }
  }

  async function generate(override?: Partial<{ prompt: string; seed: string | number | null }>) {
    const p = (override?.prompt ?? prompt).trim();
    if (p.length < 3) { toast('Please describe the image you want to create.', 'error'); promptRef.current?.focus(); return; }
    if (generating) return;
    setGenerating(true); setResults([]);
    try {
      const seedVal = override?.seed !== undefined ? override.seed : (seed.trim() === '' ? null : parseInt(seed));
      const r = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: p, aspect, quality, style, count, negativePrompt: negative, seed: seedVal, model, isPublic }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Generation failed');
      const imgs: Img[] = j.images || [];
      setResults(imgs);
      setRecent((prev) => [...imgs, ...prev].slice(0, 12));
      toast(imgs.length === 1 ? 'Your image is ready ✨' : `${imgs.length} images ready ✨`);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    } catch (e: any) {
      toast(e.message || 'Generation failed — please try again in a moment.', 'error');
    } finally { setGenerating(false); }
  }

  function regenerate(img: Img) {
    setPrompt(img.prompt); setStyle(img.style); setAspect(img.aspect); setQuality(img.quality);
    generate({ prompt: img.prompt, seed: null });
  }
  function remix(img: Img) {
    setPrompt(img.prompt + ' — new variation, different viewpoint');
    generate({ prompt: img.prompt + ' — new variation, different viewpoint', seed: null });
  }

  const filteredSuggestions = SUGGESTIONS.filter((s) => cat === 'Trending' ? (s.category === 'Trending' || ['Nature', 'Fantasy'].includes(s.category)) : s.category === cat);
  const visibleSuggestions = cat === 'Trending' ? SUGGESTIONS.slice(0, 8) : SUGGESTIONS.filter((s) => s.category === cat);

  const seg = (active: boolean) => `px-3 py-2 rounded-xl text-sm font-bold transition ${active ? 'bg-deep text-white shadow-pop' : 'bg-mintlight text-ink/80 hover:bg-mint'}`;

  return (
    <div>
      {/* HERO + WORKSPACE */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-mint/70 blur-3xl" />
          <div className="absolute top-64 -left-32 w-80 h-80 rounded-full bg-mint/50 blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-8 text-center">
          <span className="inline-flex items-center gap-2 bg-white border border-mint shadow-pop rounded-full px-4 py-1.5 text-xs font-bold text-deep">✦ FREE AI IMAGE GENERATOR · NO SIGN-UP NEEDED</span>
          <h1 className="mt-5 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">Turn Your Imagination<br className="hidden sm:block" /> Into <span className="text-primary">Images.</span></h1>
          <p className="mt-4 text-lg sm:text-xl text-muted font-medium">Describe anything. Create everything.</p>

          {/* COMPOSER */}
          <div className="mt-8 bg-white rounded-[28px] shadow-lift border border-mint p-4 sm:p-5 text-left">
            <label htmlFor="prompt" className="sr-only">Image prompt</label>
            <textarea id="prompt" ref={promptRef} value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3}
              placeholder="Describe the image you want to create..."
              className="w-full resize-none rounded-2xl bg-bgsoft border border-mint/70 p-4 text-[16px] leading-relaxed outline-none focus:border-primary focus:ring-4 focus:ring-mint/60 transition"
              onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generate(); }} />
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted px-1">
              <span>{prompt.length}/1200</span><span className="hidden sm:inline">·</span><span className="hidden sm:inline">Ctrl/Cmd + Enter to generate</span>
              <span className="ml-auto">{dims.width} × {dims.height}px</span>
            </div>

            <div className="mt-4 grid gap-4">
              <div>
                <p className="text-xs font-extrabold tracking-wide text-muted mb-2">ASPECT RATIO</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Aspect ratio">
                  {ASPECTS.map((a) => <button key={a.key} role="radio" aria-checked={aspect === a.key} onClick={() => setAspect(a.key)} title={`${a.label} ${a.desc}`} className={seg(aspect === a.key)}>{a.label} <span className="opacity-60 font-semibold">{a.desc}</span></button>)}
                </div>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-muted mb-2">QUALITY</p>
                  <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Quality">
                    {QUALITIES.map((q) => <button key={q.key} role="radio" aria-checked={quality === q.key} onClick={() => setQuality(q.key)} title={q.desc} className={seg(quality === q.key)}>{q.label}</button>)}
                  </div>
                  <p className="text-[11px] text-muted mt-1.5">{QUALITIES.find((q) => q.key === quality)?.desc} · Larger = slower on free models</p>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-muted mb-2">NUMBER OF IMAGES</p>
                  <div className="flex gap-2" role="radiogroup" aria-label="Number of images">
                    {countOptions.map((n) => <button key={n} role="radio" aria-checked={count === n} onClick={() => setCount(n)} className={seg(count === n)}>{n}</button>)}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-muted mb-2">MODEL</p>
                  <select value={model} onChange={(e) => setModel(e.target.value)} className="w-full rounded-xl border border-mint bg-mintlight/60 px-3 py-2.5 text-sm font-semibold outline-none focus:border-primary" aria-label="Model">
                    {providers.length === 0 && <option value="flux">FLUX.1 Schnell (Free)</option>}
                    {providers.map((p) => (
                      <optgroup key={p.id} label={`${p.label}${p.configured ? '' : ' — needs API key'}`}>
                        {p.models.map((m) => <option key={m.id} value={m.id}>{m.label}{m.note ? ` · ${m.note}` : ''}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <p className="text-xs font-extrabold tracking-wide text-muted mb-2">ART STYLE</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Art style">
                  {STYLES.map((s) => <button key={s.key} role="radio" aria-checked={style === s.key} onClick={() => setStyle(s.key)} title={s.key === 'custom' ? 'Use your prompt exactly as written' : `Adds: ${s.suffix}`} className={seg(style === s.key)}><span className="text-primary mr-1">{s.emoji}</span>{s.label}</button>)}
                </div>
              </div>

              <button onClick={() => setShowAdvanced(!showAdvanced)} className="justify-self-start text-sm font-bold text-deep hover:text-primary" aria-expanded={showAdvanced}>⚙ Advanced settings {showAdvanced ? '▴' : '▾'} <span className="text-muted font-medium">(negative prompt · seed · privacy)</span></button>
              {showAdvanced && (
                <div className="grid sm:grid-cols-3 gap-4 bg-bgsoft border border-mint/70 rounded-2xl p-4 pop-in">
                  <div className="sm:col-span-1">
                    <label htmlFor="neg" className="text-xs font-extrabold tracking-wide text-muted">NEGATIVE PROMPT</label>
                    <input id="neg" value={negative} onChange={(e) => setNegative(e.target.value)} placeholder="e.g. blurry, deformed, watermark" className="mt-1.5 w-full rounded-xl border border-mint bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" />
                    <p className="text-[11px] text-muted mt-1">Native on Hugging Face; phrased as “avoid …” on free FLUX.</p>
                  </div>
                  <div>
                    <label htmlFor="seed" className="text-xs font-extrabold tracking-wide text-muted">SEED <span className="normal-case font-medium">(optional, for reproducibility)</span></label>
                    <input id="seed" value={seed} onChange={(e) => setSeed(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} placeholder="Random if empty" inputMode="numeric" className="mt-1.5 w-full rounded-xl border border-mint bg-white px-3 py-2.5 text-sm outline-none focus:border-primary" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold tracking-wide text-muted">VISIBILITY</p>
                    <div className="flex gap-2 mt-1.5">
                      <button onClick={() => setIsPublic(true)} className={seg(isPublic)}>🌐 Public</button>
                      <button onClick={() => setIsPublic(false)} className={seg(!isPublic)}>🔒 Private</button>
                    </div>
                    <p className="text-[11px] text-muted mt-1">Public images appear in Explore.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button onClick={() => generate()} disabled={generating} className="flex-1 py-4 rounded-full bg-primary text-white text-base font-extrabold shadow-lift hover:bg-primarydark disabled:opacity-60 disabled:cursor-wait transition active:scale-[0.99]">
                {generating ? '✨ Creating your image…' : '✨ Generate Image'}
              </button>
              <button onClick={enhance} disabled={enhancing || generating} title="AI rewrites your prompt with lighting, composition and detail" className="px-6 py-4 rounded-full bg-white border-2 border-mint text-deep font-extrabold hover:border-primary hover:bg-mintlight disabled:opacity-60 transition">
                {enhancing ? 'Enhancing…' : '🪄 Enhance Prompt'}
              </button>
              <button onClick={surprise} disabled={generating} title="Random creative prompt" className="px-6 py-4 rounded-full bg-deep text-white font-extrabold hover:opacity-90 disabled:opacity-60 transition">🎲 Surprise Me</button>
            </div>
            {generating && <p className="text-center text-sm text-muted mt-3" role="status">{['Warming up the image model…', 'Interpreting your imagination…', 'Painting pixels on the free model…', 'Adding finishing details…', 'Almost there — free models can take 10–40 seconds…'][progressHint]}</p>}
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-muted font-medium">
            <span>✓ Free forever — no subscription</span><span>✓ No sign-up required</span><span>✓ FLUX model, real generation</span><span>✓ Honest limits on the <a className="underline text-deep font-bold" href="/about">About page</a></span>
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 sm:px-6 scroll-mt-24" aria-live="polite">
        {generating ? (
          <div>
            <div className="h-1.5 bg-mint rounded-full overflow-hidden mb-6"><div className="h-full w-1/3 bg-primary rounded-full progress-slide" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="rounded-3xl bg-white shadow-pop overflow-hidden">
                  <div className={`shimmer ${aspect === '16:9' ? 'aspect-video' : aspect === '3:4' || aspect === '9:16' ? 'aspect-[3/4]' : aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-square'} grid place-items-center`}><span className="text-3xl spin-slow inline-block">✦</span></div>
                  <div className="p-4"><div className="h-3 shimmer rounded w-3/4" /><div className="h-3 shimmer rounded w-1/2 mt-2" /></div>
                </div>
              ))}
            </div>
          </div>
        ) : results.length > 0 ? (
          <div>
            <div className="flex items-center gap-3 mb-4"><h2 className="text-xl font-extrabold">Your creation{results.length > 1 ? 's' : ''}</h2><span className="bg-mint text-deep text-xs font-bold px-2.5 py-1 rounded-full">{results.length} image{results.length > 1 ? 's' : ''}</span></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {results.map((img) => (
                <div key={img.id}>
                  <ImageCard img={img} onPreview={setPreview} onChange={() => {}} />
                  <div className="flex gap-2 mt-2 px-1">
                    <button onClick={() => regenerate(img)} className="flex-1 py-2 rounded-full bg-white border border-mint text-deep text-xs font-bold hover:bg-mintlight shadow-pop">↻ Regenerate</button>
                    <button onClick={() => remix(img)} className="flex-1 py-2 rounded-full bg-white border border-mint text-deep text-xs font-bold hover:bg-mintlight shadow-pop" title="New variation of this idea">✦ Remix variation</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* SUGGESTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">What will you create today?</h2><p className="text-muted mt-1 text-sm">Tap any idea to load it into the editor. Previews are real images generated live from those prompts.</p></div>
          <button onClick={surprise} className="px-5 py-2.5 rounded-full bg-deep text-white text-sm font-bold hover:opacity-90">🎲 Surprise Me</button>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {CATEGORIES.map((c) => <button key={c} onClick={() => setCat(c)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition ${cat === c ? 'bg-deep text-white' : 'bg-white border border-mint text-ink/70 hover:bg-mintlight'}`}>{c}</button>)}
        </div>
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(cat === 'Trending' ? visibleSuggestions : SUGGESTIONS.filter((s) => s.category === cat)).map((s) => (
            <button key={s.prompt} onClick={() => applySuggestion(s)} className="group text-left bg-white rounded-3xl overflow-hidden shadow-pop hover:shadow-lift transition border border-mint/50" title={`Use prompt: ${s.prompt}`}>
              <span className="relative block aspect-[4/3] bg-mintlight overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl(s)} alt={s.prompt} loading="lazy" onError={(e) => { const t = e.currentTarget; const n = Number(t.dataset.retries || 0); if (n < 3) { t.dataset.retries = String(n + 1); setTimeout(() => { t.src = previewUrl(s); }, 15000 * (n + 1)); } }} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                <span className="absolute bottom-2.5 right-2.5 bg-white/95 text-deep text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow opacity-0 group-hover:opacity-100 transition">Use this →</span>
              </span>
              <span className="block p-3.5"><span className="block text-[13px] font-semibold line-clamp-2 leading-snug">{s.prompt}</span><span className="block text-[11px] text-muted mt-1.5 font-semibold">{s.category} · {s.style}</span></span>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED STYLES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Featured styles</h2>
        <p className="text-muted mt-1 text-sm">One prompt, ten ways to see it. Pick a style card to try it instantly.</p>
        <div className="mt-5 grid grid-cols-2 md:grid-cols-5 gap-4">
          {STYLES.filter((s) => s.key !== 'custom').slice(0, 10).map((s) => (
            <button key={s.key} onClick={() => { setStyle(s.key); promptRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast(`${s.label} style selected.`, 'info'); }} className={`rounded-3xl p-5 text-left border transition shadow-pop hover:shadow-lift ${style === s.key ? 'bg-deep text-white border-deep' : 'bg-white border-mint/60 hover:border-primary'}`}>
              <span className={`text-2xl ${style === s.key ? 'text-mint' : 'text-primary'}`}>{s.emoji}</span>
              <span className="block font-extrabold mt-2">{s.label}</span>
              <span className={`block text-xs mt-1 line-clamp-2 ${style === s.key ? 'text-mint/80' : 'text-muted'}`}>{s.suffix || 'Your words, exactly as written'}</span>
            </button>
          ))}
        </div>
      </section>

      {/* RECENT */}
      {recent.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
          <div className="flex items-end justify-between gap-3"><div><h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Recently generated by you</h2><p className="text-muted mt-1 text-sm">Saved on IB AI — find them anytime in My Creations (no account needed on this device).</p></div><a href="/creations" className="shrink-0 text-sm font-bold text-primary hover:text-primarydark">View all →</a></div>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recent.slice(0, 4).map((img) => <ImageCard key={img.id} img={img} onPreview={setPreview} onChange={() => setRecent(recent.filter((r) => r.id !== img.id))} />)}
          </div>
        </section>
      )}

      {/* HOW IT WORKS / TRUST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16 grid md:grid-cols-3 gap-5">
        {[
          { t: '1 · Describe', b: 'Type anything in plain language — a photo, a painting, a character, a logo idea. There is no fixed prompt list; the model understands natural language.' },
          { t: '2 · Style & shape', b: 'Choose aspect ratio, quality, count and art style. Add a negative prompt or a seed for exact reproducibility when you need it.' },
          { t: '3 · Create & keep', b: 'Download full-size images, favorite the best ones, remix variations, and share public creations with a link. Everything stays free.' },
        ].map((c) => (
          <div key={c.t} className="bg-white rounded-3xl border border-mint/60 shadow-pop p-6"><h3 className="font-extrabold text-lg text-deep">{c.t}</h3><p className="text-sm text-muted leading-relaxed mt-2">{c.b}</p></div>
        ))}
      </section>

      {preview && <Lightbox img={preview} onClose={() => setPreview(null)} onChanged={() => fetch('/api/images?scope=mine&limit=12').then((r) => r.json()).then((j) => setRecent(j.images || [])).catch(() => {})} />}
    </div>
  );
}
