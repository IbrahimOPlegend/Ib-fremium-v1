'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';
import type { Img } from '@/components/ImageCard';
import { useImageActions } from '@/components/ImageCard';
import Lightbox from '@/components/Lightbox';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter(); const toast = useToast();
  const [img, setImg] = useState<Img | null>(null);
  const [fullPrompt, setFullPrompt] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(false);
  const actions = useImageActions(() => router.push('/creations'));

  useEffect(() => {
    fetch(`/api/images/${id}`).then(async (r) => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Not found');
      setImg(j.image); setFullPrompt(j.fullPrompt || j.image.prompt);
    }).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16"><div className="shimmer rounded-3xl aspect-[4/3] max-h-[60vh]" /><div className="h-4 shimmer rounded mt-6 w-2/3" /></div>;
  if (error || !img) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-5xl mb-4">🔍</div><h1 className="text-2xl font-extrabold">This image isn&apos;t available</h1>
      <p className="text-muted mt-2">{error || 'It may be private, deleted, or the link is incorrect.'}</p>
      <div className="mt-6 flex justify-center gap-3"><Link href="/" className="px-5 py-3 rounded-full bg-primary text-white font-bold">Create an image</Link><Link href="/explore" className="px-5 py-3 rounded-full bg-white border border-mint font-bold text-deep">Explore</Link></div>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <Link href="/explore" className="text-sm font-bold text-primary">← Back to Explore</Link>
      <div className="mt-5 grid lg:grid-cols-[1.5fr_1fr] gap-8 items-start">
        <button onClick={() => setPreview(true)} className="rounded-[28px] overflow-hidden shadow-lift border border-mint bg-mintlight block w-full" aria-label="View full screen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img.url} alt={img.prompt} className="w-full max-h-[72vh] object-contain" />
        </button>
        <div className="bg-white rounded-3xl border border-mint shadow-pop p-6">
          <span className="bg-mint text-deep text-xs font-bold px-3 py-1 rounded-full">{img.category}</span>
          {!img.isPublic && <span className="ml-2 bg-deep text-white text-xs font-bold px-3 py-1 rounded-full">🔒 Private</span>}
          <h1 className="text-xl font-extrabold leading-snug mt-4">{img.prompt}</h1>
          <dl className="mt-5 space-y-2.5 text-sm">
            {[
              ['Creator', img.ownerName], ['Style', img.style], ['Quality', img.quality], ['Size', `${img.width} × ${img.height}px`],
              ['Aspect ratio', img.aspect], ['Seed', String(img.seed)], ['Model', `${img.model} · ${img.provider}`],
              ['Created', new Date(img.createdAt).toLocaleString()], ['Likes', String(img.likes)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-mintlight pb-2"><dt className="text-muted font-semibold">{k}</dt><dd className="font-bold text-right capitalize">{v}</dd></div>
            ))}
          </dl>
          <details className="mt-4 bg-bgsoft border border-mint/70 rounded-2xl p-3">
            <summary className="text-sm font-bold cursor-pointer">Full prompt sent to model</summary>
            <p className="text-xs text-muted leading-relaxed mt-2 break-words">{fullPrompt}</p>
          </details>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <a href={`${img.url}?download=1`} download className="text-center px-4 py-3 rounded-full bg-primary text-white font-bold hover:bg-primarydark text-sm">↓ Download</a>
            <button onClick={() => actions.toggleLike(img, setImg)} className={`px-4 py-3 rounded-full font-bold text-sm transition ${img.liked ? 'bg-red-50 text-red-600' : 'bg-mintlight text-deep hover:bg-mint'}`}>{img.liked ? '♥ Favorited' : '♡ Favorite'} · {img.likes}</button>
            <button onClick={() => actions.copyPrompt(img)} className="px-4 py-3 rounded-full bg-mintlight text-deep font-bold hover:bg-mint text-sm">Copy prompt</button>
            <button onClick={() => actions.share(img)} className="px-4 py-3 rounded-full bg-mintlight text-deep font-bold hover:bg-mint text-sm">Share</button>
            <button onClick={() => { navigator.clipboard?.writeText(img.prompt).then(() => toast('Prompt copied — paste it on the home page to remix.')).catch(() => {}); router.push('/'); }} className="px-4 py-3 rounded-full bg-deep text-white font-bold hover:opacity-90 text-sm">✦ Remix this idea</button>
            {img.isMine && <button onClick={() => actions.remove(img)} className="px-4 py-3 rounded-full bg-red-50 text-red-600 font-bold hover:bg-red-100 text-sm">🗑 Delete</button>}
          </div>
          {img.isMine && (
            <button onClick={() => actions.togglePublic(img, setImg)} className="mt-3 w-full py-2.5 rounded-full border border-mint text-sm font-bold text-deep hover:bg-mintlight">
              {img.isPublic ? 'Make private (hide from Explore)' : 'Make public (show in Explore)'}
            </button>
          )}
        </div>
      </div>
      {preview && <Lightbox img={img} onClose={() => setPreview(false)} onChanged={() => fetch(`/api/images/${id}`).then((r) => r.json()).then((j) => j.image && setImg(j.image)).catch(() => {})} />}
    </div>
  );
}
