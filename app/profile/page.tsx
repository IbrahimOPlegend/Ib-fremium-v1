'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';

export default function Page() {
  const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [name, setName] = useState(''); const [saving, setSaving] = useState(false);
  useEffect(() => { fetch('/api/auth/me').then((r) => r.json()).then((j) => { setData(j); setName(j.user?.name || ''); }).catch(() => {}); }, []);
  if (!data) return <div className="max-w-3xl mx-auto px-4 py-16"><div className="shimmer h-48 rounded-3xl" /></div>;
  const { user, isGuest, stats } = data;
  const initials = (user?.name || name || 'G').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const r = await fetch('/api/auth/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      setData((d: any) => ({ ...d, user: j.user })); toast('Profile updated.');
    } catch (e: any) { toast(e.message || 'Could not save.', 'error'); }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Your profile</h1>
      <div className="mt-6 bg-white rounded-[28px] border border-mint shadow-pop p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <span className="w-20 h-20 rounded-full grid place-items-center text-white text-2xl font-extrabold shrink-0" style={{ background: user?.avatarColor || '#10B981' }}>{initials}</span>
          <div className="text-center sm:text-left">
            <h2 className="text-xl font-extrabold">{user?.name || 'Guest creator'}</h2>
            <p className="text-sm text-muted">{user ? user.email : 'Browsing as guest — your creations are saved on this browser session.'}</p>
            {user?.hasGoogle && <span className="inline-block mt-1.5 bg-mint text-deep text-[11px] font-bold px-2.5 py-1 rounded-full">Linked with Google</span>}
            {!user && <Link href="/signup" className="inline-block mt-2 text-sm font-bold text-primary">Create a free account to keep creations everywhere →</Link>}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7">
          {[
            ['Creations', stats?.creations ?? 0], ['Favorites', stats?.favorites ?? 0],
            ['Likes received', stats?.likesReceived ?? 0], ['Public images', stats?.publicCount ?? 0],
          ].map(([k, v]) => (
            <div key={k as string} className="bg-mintlight rounded-2xl p-4 text-center"><p className="text-2xl font-extrabold text-deep">{v}</p><p className="text-xs font-bold text-muted mt-0.5">{k}</p></div>
          ))}
        </div>
        {user && (
          <form onSubmit={save} className="mt-7 flex flex-col sm:flex-row gap-3">
            <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 rounded-full border border-mint bg-bgsoft px-4 py-3 outline-none focus:border-primary" placeholder="Display name" aria-label="Display name" maxLength={60} />
            <button disabled={saving} className="px-6 py-3 rounded-full bg-primary text-white font-bold hover:bg-primarydark disabled:opacity-60">{saving ? 'Saving…' : 'Save name'}</button>
          </form>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/creations" className="px-5 py-2.5 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">🖼 My Creations</Link>
          <Link href="/favorites" className="px-5 py-2.5 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">♥ Favorites</Link>
          <Link href="/settings" className="px-5 py-2.5 rounded-full bg-mintlight text-deep text-sm font-bold hover:bg-mint">⚙ Settings</Link>
          {!user && <Link href="/login" className="px-5 py-2.5 rounded-full bg-deep text-white text-sm font-bold">Log in</Link>}
        </div>
      </div>
    </div>
  );
}
