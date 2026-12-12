'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import Logo from '@/components/Logo';
import { useToast } from '@/components/Toast';

function GoogleButton() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    try {
      const r = await fetch('/api/auth/google', { redirect: 'manual' });
      const loc = r.headers.get('location');
      if (loc) { location.href = loc; return; }
      const ct = r.headers.get('content-type') || '';
      if (ct.includes('json')) { const j = await r.json(); throw new Error(j.error || 'Google sign-in is not configured yet.'); }
      throw new Error('Google sign-in is not configured yet. Use email below — it works right now.');
    } catch (e: any) { toast(e.message, 'error'); setBusy(false); }
  }
  return (
    <button onClick={go} disabled={busy} className="w-full flex items-center justify-center gap-3 rounded-full border-2 border-mint bg-white py-3.5 font-bold text-ink hover:border-primary transition disabled:opacity-60">
      <span className="font-extrabold text-lg leading-none"><span className="text-[#4285F4]">G</span><span className="text-[#EA4335]">o</span><span className="text-[#FBBC05]">o</span><span className="text-[#4285F4]">g</span><span className="text-[#34A853]">l</span><span className="text-[#EA4335]">e</span></span>
      {busy ? 'Connecting…' : 'Continue with Google'}
    </button>
  );
}

function Form() {
  const router = useRouter(); const toast = useToast(); const sp = useSearchParams();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(sp.get('error') || '');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: pw }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Login failed');
      toast(`Welcome back, ${j.user.name}!`);
      router.push('/'); router.refresh();
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-[28px] shadow-lift border border-mint p-7 sm:p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="text-2xl font-extrabold text-center mt-5">Welcome back</h1>
        <p className="text-center text-sm text-muted mt-1">Log in to keep your creations across devices. <br />No account? You can still generate for free.</p>
        <div className="mt-6"><GoogleButton /></div>
        <div className="flex items-center gap-3 my-5"><span className="flex-1 h-px bg-mint" /><span className="text-xs font-bold text-muted">OR EMAIL</span><span className="flex-1 h-px bg-mint" /></div>
        {err && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-2xl px-4 py-3" role="alert">{err}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div><label htmlFor="email" className="text-sm font-bold">Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" autoComplete="email" /></div>
          <div><label htmlFor="pw" className="text-sm font-bold">Password</label><input id="pw" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Your password" className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" autoComplete="current-password" /></div>
          <button disabled={busy} className="w-full py-3.5 rounded-full bg-primary text-white font-extrabold hover:bg-primarydark disabled:opacity-60">{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="text-center text-sm text-muted mt-5">New to IB AI? <Link href="/signup" className="font-bold text-deep underline">Create a free account</Link></p>
        <p className="text-center text-sm mt-3"><Link href="/" className="font-bold text-primary">← Continue as guest (free generation)</Link></p>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Form /></Suspense>; }
