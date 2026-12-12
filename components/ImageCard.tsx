'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from './Toast';
import { aspectClass, timeAgo } from '@/lib/serialize';

export interface Img {
  id: string; prompt: string; style: string; aspect: string; quality: string; seed: number | null;
  model: string; provider: string; ownerName: string; ownerId: string; isPublic: boolean;
  category: string; likes: number; liked: boolean; isMine: boolean; width: number; height: number;
  createdAt: number; url: string;
}

export async function apiLike(id: string): Promise<Img | null> {
  const r = await fetch(`/api/images/${id}/like`, { method: 'POST' });
  if (!r.ok) return null;
  const j = await r.json(); return j.image;
}

export function useImageActions(onChange?: () => void) {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function toggleLike(img: Img, optimistic: (u: Img) => void) {
    optimistic({ ...img, liked: !img.liked, likes: img.likes + (img.liked ? -1 : 1) });
    try {
      const updated = await apiLike(img.id);
      if (!updated) throw new Error();
      optimistic(updated);
    } catch { optimistic(img); toast('Could not update favorite. Please try again.', 'error'); }
  }
  async function togglePublic(img: Img, apply: (u: Img) => void) {
    setBusy(img.id);
    try {
      const r = await fetch(`/api/images/${img.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isPublic: !img.isPublic }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Failed');
      apply(j.image); toast(j.image.isPublic ? 'Now public — visible in Explore.' : 'Now private — only you can see it.');
    } catch (e: any) { toast(e.message || 'Could not change visibility.', 'error'); }
    finally { setBusy(null); }
  }
  async function remove(img: Img) {
    if (!confirm('Delete this image permanently?')) return;
    setBusy(img.id);
    try {
      const r = await fetch(`/api/images/${img.id}`, { method: 'DELETE' });
      if (!r.ok) { const j = await r.json(); throw new Error(j.error); }
      toast('Image deleted.'); onChange?.();
    } catch (e: any) { toast(e.message || 'Could not delete.', 'error'); }
    finally { setBusy(null); }
  }
  async function share(img: Img) {
    const url = `${location.origin}/image/${img.id}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'IB AI creation', text: img.prompt, url }); return; }
      throw new Error('no-share');
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      try { await navigator.clipboard.writeText(url); toast('Share link copied to clipboard.'); }
      catch { toast('Copy this link: ' + url, 'info'); }
    }
  }
  async function copyPrompt(img: Img) {
    try { await navigator.clipboard.writeText(img.prompt); toast('Prompt copied.'); }
    catch { toast('Could not copy — select the prompt text manually.', 'error'); }
  }
  return { busy, toggleLike, togglePublic, remove, share, copyPrompt };
}

export default function ImageCard({ img, onPreview, onChange }: { img: Img; onPreview?: (i: Img) => void; onChange?: () => void }) {
  const [cur, setCur] = useState(img);
  const actions = useImageActions(onChange);
  return (
    <article className="group bg-white rounded-3xl overflow-hidden shadow-pop hover:shadow-lift transition rise border border-mint/50">
      <button onClick={() => onPreview?.(cur)} className={`relative block w-full ${aspectClass(cur.aspect)} bg-mintlight overflow-hidden`} aria-label={`View: ${cur.prompt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.url} alt={cur.prompt} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition duration-500" />
        <span className="absolute inset-0 bg-deep/0 group-hover:bg-deep/25 transition grid place-items-center">
          <span className="opacity-0 group-hover:opacity-100 transition bg-white text-deep text-xs font-bold px-3 py-1.5 rounded-full shadow">⛶ View full screen</span>
        </span>
        {!cur.isPublic && <span className="absolute top-3 left-3 bg-deep text-white text-[11px] font-bold px-2.5 py-1 rounded-full">🔒 Private</span>}
        <span className="absolute bottom-3 right-3 bg-white/90 text-deep text-[11px] font-bold px-2 py-1 rounded-full">{cur.category}</span>
      </button>
      <div className="p-4">
        <p className="text-sm font-medium line-clamp-2 leading-snug min-h-[2.5rem]" title={cur.prompt}>{cur.prompt}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-muted">
          <span className="w-6 h-6 rounded-full bg-mint grid place-items-center text-deep font-bold text-[10px]">{cur.ownerName.slice(0, 1).toUpperCase()}</span>
          <span className="font-semibold text-ink/70 truncate">{cur.ownerName}</span><span>·</span><span>{timeAgo(cur.createdAt)}</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <button onClick={() => actions.toggleLike(cur, setCur)} aria-pressed={cur.liked} title={cur.liked ? 'Remove from favorites' : 'Add to favorites'} className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${cur.liked ? 'bg-red-50 text-red-600' : 'bg-mintlight text-deep hover:bg-mint'}`}>{cur.liked ? '♥' : '♡'} {cur.likes}</button>
          <button onClick={() => actions.copyPrompt(cur)} title="Copy prompt" className="px-3 py-1.5 rounded-full text-xs font-bold bg-mintlight text-deep hover:bg-mint transition">Copy prompt</button>
          <button onClick={() => actions.share(cur)} title="Share" className="px-3 py-1.5 rounded-full text-xs font-bold bg-mintlight text-deep hover:bg-mint transition">Share</button>
          <Link href={`/image/${cur.id}`} className="ml-auto text-xs font-bold text-primary hover:text-primarydark">Details →</Link>
        </div>
        {cur.isMine && (
          <div className="mt-3 pt-3 border-t border-mintlight flex gap-1.5">
            <a href={`${cur.url}?download=1`} download title="Download full-size image" className="flex-1 text-center px-2 py-1.5 rounded-full text-xs font-bold bg-primary text-white hover:bg-primarydark">↓ Download</a>
            <button disabled={actions.busy === cur.id} onClick={() => actions.togglePublic(cur, setCur)} className="flex-1 px-2 py-1.5 rounded-full text-xs font-bold bg-mintlight text-deep hover:bg-mint disabled:opacity-50">{cur.isPublic ? 'Make private' : 'Make public'}</button>
            <button disabled={actions.busy === cur.id} onClick={() => actions.remove(cur)} className="px-3 py-1.5 rounded-full text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 disabled:opacity-50" title="Delete">🗑</button>
          </div>
        )}
      </div>
    </article>
  );
}
