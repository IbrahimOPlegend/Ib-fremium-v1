'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import ImageCard, { type Img } from './ImageCard';
import Lightbox from './Lightbox';
import { CATEGORIES } from '@/lib/constants';

export default function Gallery({ scope, title, subtitle, emptyTitle, emptyText, showFilters = true }: {
  scope: 'public' | 'mine' | 'favorites'; title: string; subtitle?: string; emptyTitle: string; emptyText: string; showFilters?: boolean;
}) {
  const [items, setItems] = useState<Img[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState(''); const [cat, setCat] = useState('All'); const [sort, setSort] = useState<'recent' | 'popular'>('recent');
  const [preview, setPreview] = useState<Img | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (offset = 0, append = false) => {
    if (append) setLoadingMore(true); else setLoading(true);
    setError('');
    try {
      const p = new URLSearchParams({ scope, limit: '48', offset: String(offset), sort });
      if (q.trim()) p.set('q', q.trim());
      if (cat !== 'All') p.set('category', cat);
      const r = await fetch(`/api/images?${p}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Failed to load');
      setItems((prev) => append ? [...prev, ...j.images] : j.images);
      setHasMore(j.hasMore);
    } catch (e: any) { setError(e.message || 'Could not load images.'); }
    finally { setLoading(false); setLoadingMore(false); }
  }, [scope, q, cat, sort]);

  useEffect(() => { const t = setTimeout(() => load(0), 250); return () => clearTimeout(t); }, [load]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="text-muted mt-2 max-w-2xl">{subtitle}</p>}

      {showFilters && (
        <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center">
          <label className="flex-1 relative">
            <span className="sr-only">Search images</span>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">⌕</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search prompts, categories, creators…" className="w-full rounded-full border border-mint bg-white pl-10 pr-4 py-3 text-sm shadow-pop focus:border-primary outline-none" />
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-full border border-mint bg-white px-4 py-3 text-sm font-semibold shadow-pop" aria-label="Sort">
            <option value="recent">Most recent</option><option value="popular">Most loved</option>
          </select>
        </div>
      )}
      {showFilters && (
        <div className="mt-4 flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition ${cat === c ? 'bg-deep text-white' : 'bg-white text-ink/70 border border-mint hover:bg-mintlight'}`}>{c}</button>
          ))}
        </div>
      )}

      {error && <div className="mt-8 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-sm font-medium">{error} <button onClick={() => load(0)} className="underline font-bold ml-2">Retry</button></div>}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" aria-label="Loading">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="rounded-3xl overflow-hidden bg-white shadow-pop"><div className="shimmer aspect-square" /><div className="p-4 space-y-2"><div className="h-3 shimmer rounded" /><div className="h-3 shimmer rounded w-2/3" /></div></div>)}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 text-center bg-white border border-dashed border-primary/40 rounded-3xl py-16 px-6">
          <div className="text-5xl mb-4">✨</div>
          <h2 className="text-xl font-extrabold">{emptyTitle}</h2>
          <p className="text-muted mt-2 max-w-md mx-auto text-sm leading-relaxed">{emptyText}</p>
          <Link href="/" className="inline-block mt-6 px-6 py-3 rounded-full bg-primary text-white font-bold shadow-pop hover:bg-primarydark">Create your first image →</Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((img) => <ImageCard key={img.id} img={img} onPreview={setPreview} onChange={() => load(0)} />)}
          </div>
          {hasMore && <div className="text-center mt-10"><button disabled={loadingMore} onClick={() => load(items.length, true)} className="px-6 py-3 rounded-full bg-white border border-mint font-bold text-deep shadow-pop hover:bg-mintlight disabled:opacity-50">{loadingMore ? 'Loading…' : 'Load more'}</button></div>}
        </>
      )}
      {preview && <Lightbox img={preview} onClose={() => setPreview(null)} onChanged={() => load(0)} />}
    </div>
  );
}
