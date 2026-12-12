'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import type { Img } from './ImageCard';
import { useImageActions } from './ImageCard';

export default function Lightbox({ img, onClose, onChanged }: { img: Img; onClose: () => void; onChanged?: () => void }) {
  const actions = useImageActions(onChanged);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] bg-deep/90 backdrop-blur-sm overflow-y-auto" role="dialog" aria-modal="true" aria-label="Image preview" onClick={onClose}>
      <div className="min-h-full flex items-center justify-center p-4 py-8">
        <div className="pop-in bg-white rounded-3xl shadow-lift max-w-4xl w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt={img.prompt} className="w-full max-h-[68vh] object-contain bg-mintlight" />
          <div className="p-5">
            <p className="font-semibold leading-relaxed">{img.prompt}</p>
            <p className="text-xs text-muted mt-2">Style: <b className="text-ink capitalize">{img.style}</b> · {img.width}×{img.height} · Seed {img.seed} · {img.model} via {img.provider} · by {img.ownerName}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`${img.url}?download=1`} download className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:bg-primarydark">↓ Download full size</a>
              <button onClick={() => { actions.toggleLike(img, () => onChanged?.()); }} className="px-4 py-2 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">{img.liked ? '♥ Favorited' : '♡ Favorite'} ({img.likes})</button>
              <button onClick={() => actions.copyPrompt(img)} className="px-4 py-2 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">Copy prompt</button>
              <button onClick={() => actions.share(img)} className="px-4 py-2 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">Share</button>
              <Link href={`/image/${img.id}`} className="px-4 py-2 rounded-full bg-deep text-white text-sm font-bold hover:opacity-90">Open details →</Link>
              {img.isMine && <button onClick={() => { actions.remove(img); onClose(); }} className="px-4 py-2 rounded-full bg-red-50 text-red-600 text-sm font-bold hover:bg-red-100">Delete</button>}
              <button onClick={onClose} className="ml-auto px-4 py-2 rounded-full text-sm font-bold text-muted hover:bg-mintlight">Close ✕</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
