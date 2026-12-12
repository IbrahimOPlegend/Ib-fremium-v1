'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ASPECTS, QUALITIES, STYLES } from '@/lib/constants';
import { useToast } from '@/components/Toast';

export default function Page() {
  const router = useRouter(); const toast = useToast();
  const [data, setData] = useState<any>(null);
  const [name, setName] = useState(''); const [aspect, setAspect] = useState('1:1'); const [style, setStyle] = useState('digital');
  const [quality, setQuality] = useState('high'); const [pub, setPub] = useState(true);
  const [busy, setBusy] = useState(false); const [confirmDel, setConfirmDel] = useState('');

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.json()).then((j) => {
      setData(j);
      if (j.user) { setName(j.user.name); setAspect(j.user.defaultAspect); setStyle(j.user.defaultStyle); setQuality(j.user.defaultQuality); setPub(j.user.defaultPublic); }
    }).catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await fetch('/api/auth/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, defaultAspect: aspect, defaultStyle: style, defaultQuality: quality, defaultPublic: pub }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      setData((d: any) => ({ ...d, user: j.user })); toast('Settings saved — they now pre-fill the generator.');
    } catch (e: any) { toast(e.message || 'Could not save settings.', 'error'); }
    finally { setBusy(false); }
  }
  async function del() {
    if (confirmDel !== 'DELETE') { toast('Type DELETE to confirm.', 'error'); return; }
    if (!confirm('Delete your account and ALL your images permanently? This cannot be undone.')) return;
    setBusy(true);
    try {
      const r = await fetch('/api/auth/me', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: 'DELETE' }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      toast('Account deleted.'); router.push('/'); router.refresh();
    } catch (e: any) { toast(e.message, 'error'); setBusy(false); }
  }

  if (!data) return <div className="max-w-3xl mx-auto px-4 py-16"><div className="shimmer h-64 rounded-3xl" /></div>;
  const user = data.user;
  const sel = 'w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary font-semibold';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Settings</h1>
      {!user ? (
        <div className="mt-6 bg-white rounded-3xl border border-mint shadow-pop p-6 sm:p-8 text-center">
          <p className="text-4xl mb-3">👋</p>
          <h2 className="font-extrabold text-xl">You&apos;re browsing as a guest</h2>
          <p className="text-sm text-muted mt-2 leading-relaxed">Guest generation is fully free. Create an account to save default style, aspect and privacy choices across devices — your guest creations move over automatically.</p>
          <div className="mt-5 flex justify-center gap-3 flex-wrap">
            <Link href="/signup" className="px-6 py-3 rounded-full bg-primary text-white font-bold hover:bg-primarydark">Create free account</Link>
            <Link href="/login" className="px-6 py-3 rounded-full bg-white border border-mint font-bold text-deep">Log in</Link>
          </div>
          <p className="text-xs text-muted mt-6">Current guest activity: {data.stats?.creations ?? 0} creations · {data.stats?.favorites ?? 0} favorites on this session.</p>
        </div>
      ) : (
        <>
          <form onSubmit={save} className="mt-6 bg-white rounded-[28px] border border-mint shadow-pop p-6 sm:p-8 space-y-5">
            <div><label htmlFor="name" className="text-sm font-bold">Display name</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" maxLength={60} /></div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><label htmlFor="aspect" className="text-sm font-bold">Default aspect</label><select id="aspect" value={aspect} onChange={(e) => setAspect(e.target.value)} className={`mt-1.5 ${sel}`}>{ASPECTS.map((a) => <option key={a.key} value={a.key}>{a.label} ({a.desc})</option>)}</select></div>
              <div><label htmlFor="style" className="text-sm font-bold">Default style</label><select id="style" value={style} onChange={(e) => setStyle(e.target.value)} className={`mt-1.5 ${sel}`}>{STYLES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></div>
              <div><label htmlFor="quality" className="text-sm font-bold">Default quality</label><select id="quality" value={quality} onChange={(e) => setQuality(e.target.value)} className={`mt-1.5 ${sel}`}>{QUALITIES.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</select></div>
            </div>
            <label className="flex items-start gap-3 bg-mintlight rounded-2xl p-4 cursor-pointer">
              <input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} className="mt-1 w-4 h-4 accent-[#10B981]" />
              <span><span className="font-bold text-sm">Make new images public by default</span><span className="block text-xs text-muted mt-0.5">Public images appear in Explore with your display name. You can change any image individually.</span></span>
            </label>
            <button disabled={busy} className="px-7 py-3.5 rounded-full bg-primary text-white font-extrabold hover:bg-primarydark disabled:opacity-60">{busy ? 'Saving…' : 'Save settings'}</button>
            <p className="text-xs text-muted">Signed in as <b className="text-ink">{user.email}</b>{user.hasGoogle ? ' · Google account' : ''}</p>
          </form>

          <div className="mt-5 bg-white rounded-[28px] border border-mint shadow-pop p-6 sm:p-8">
            <h2 className="font-extrabold text-lg">Your data</h2>
            <p className="text-sm text-muted mt-1">Download a copy of your profile and creation metadata (prompts, settings, likes) as JSON.</p>
            <a href="/api/auth/me?export=1" className="inline-block mt-4 px-6 py-3 rounded-full bg-mintlight text-deep font-bold hover:bg-mint text-sm">↓ Export my data (JSON)</a>
          </div>

          <div className="mt-5 bg-white rounded-[28px] border border-red-200 shadow-pop p-6 sm:p-8">
            <h2 className="font-extrabold text-lg text-red-700">Danger zone</h2>
            <p className="text-sm text-muted mt-1">Deleting your account permanently removes your profile and every image you created. This cannot be undone.</p>
            <div className="mt-4 flex flex-col sm:flex-row gap-3">
              <input value={confirmDel} onChange={(e) => setConfirmDel(e.target.value)} placeholder="Type DELETE to confirm" className="flex-1 rounded-full border border-red-200 px-4 py-3 outline-none focus:border-red-400" aria-label="Type DELETE to confirm" />
              <button disabled={busy} onClick={del} className="px-6 py-3 rounded-full bg-red-600 text-white font-bold hover:bg-red-700 disabled:opacity-60">Delete account</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
