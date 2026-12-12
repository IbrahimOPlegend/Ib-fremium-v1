'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Logo from '@/components/Logo';
import { useToast } from '@/components/Toast';

export default function Page() {
  const router = useRouter(); const toast = useToast();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await fetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password: pw }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || 'Sign-up failed');
      toast(`Account created — welcome to IB AI, ${j.user.name}!`);
      router.push('/'); router.refresh();
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  }
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-[28px] shadow-lift border border-mint p-7 sm:p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="text-2xl font-extrabold text-center mt-5">Create your free account</h1>
        <p className="text-center text-sm text-muted mt-1">Keep creations across devices, with your own profile. Still 100% free — no card, ever.</p>
        {err && <div className="mt-5 bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-2xl px-4 py-3" role="alert">{err}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div><label htmlFor="name" className="text-sm font-bold">Name</label><input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aisha Khan" className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" autoComplete="name" /></div>
          <div><label htmlFor="email" className="text-sm font-bold">Email</label><input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" autoComplete="email" /></div>
          <div><label htmlFor="pw" className="text-sm font-bold">Password</label><input id="pw" type="password" required minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters" className="mt-1.5 w-full rounded-2xl border border-mint bg-bgsoft px-4 py-3.5 outline-none focus:border-primary" autoComplete="new-password" /></div>
          <button disabled={busy} className="w-full py-3.5 rounded-full bg-primary text-white font-extrabold hover:bg-primarydark disabled:opacity-60">{busy ? 'Creating account…' : 'Create free account'}</button>
        </form>
        <div className="mt-5 bg-mintlight rounded-2xl p-4 text-xs text-deep leading-relaxed">✓ Images you already created as a guest move to this account automatically.<br />✓ Your default visibility, aspect and style can be changed in Settings anytime.</div>
        <p className="text-center text-sm text-muted mt-5">Already have an account? <Link href="/login" className="font-bold text-deep underline">Log in</Link></p>
        <p className="text-center text-xs text-muted mt-3">By signing up you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy Policy</Link>.</p>
      </div>
    </div>
  );
}
