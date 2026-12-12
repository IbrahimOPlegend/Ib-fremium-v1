'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Logo from './Logo';
import { useToast } from './Toast';

const LINKS = [
  { href: '/', label: 'Generate' },
  { href: '/explore', label: 'Explore' },
  { href: '/creations', label: 'My Creations' },
  { href: '/favorites', label: 'Favorites' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  async function loadMe() {
    try { const r = await fetch('/api/auth/me'); const j = await r.json(); setUser(j.user); } catch {}
  }
  useEffect(() => { loadMe(); }, [path]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null); setMenu(false); toast('Signed out. Your guest creations stay on this device browser history.', 'info');
    router.refresh(); router.push('/');
  }
  const isActive = (href: string) => href === '/' ? path === '/' : path?.startsWith(href);
  const initials = (user?.name || 'G').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-mint/70">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[68px] flex items-center gap-2 sm:gap-4 min-w-0">
        <Link href="/" aria-label="IB AI home" className="shrink-0 hover:opacity-90 transition">
          <span className="sm:hidden"><Logo compact /></span>
          <span className="hidden sm:inline-flex"><Logo /></span>
        </Link>
        <nav className="hidden lg:flex items-center gap-1 ml-4" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`px-3.5 py-2 rounded-full text-sm font-semibold transition ${isActive(l.href) ? 'bg-mint text-deep' : 'text-ink/70 hover:bg-mintlight hover:text-ink'}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="flex-1" />
        <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-deep bg-mint px-2.5 py-1 rounded-full" title="IB AI is free. Generation uses free-tier models — see About for honest limits.">FREE · NO SIGN-UP NEEDED</span>
        {user ? (
          <div className="relative">
            <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-full border border-mint bg-white pl-1 pr-3 py-1 hover:shadow-pop transition" aria-haspopup="menu" aria-expanded={menu}>
              <span className="w-8 h-8 rounded-full grid place-items-center text-white text-xs font-bold" style={{ background: user.avatarColor }}>{initials}</span>
              <span className="text-sm font-semibold max-w-[110px] truncate hidden sm:block">{user.name}</span>
              <span className="text-muted text-xs">▾</span>
            </button>
            {menu && (
              <div className="pop-in absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lift border border-mint p-2 z-50" role="menu">
                <div className="px-3 py-2 border-b border-mintlight mb-1"><p className="text-sm font-bold truncate">{user.name}</p><p className="text-xs text-muted truncate">{user.email}</p></div>
                {[{ href: '/profile', label: '👤  Profile' }, { href: '/settings', label: '⚙️  Settings' }, { href: '/creations', label: '🖼  My Creations' }, { href: '/favorites', label: '♥  Favorites' }].map((i) => (
                  <Link key={i.href} href={i.href} onClick={() => setMenu(false)} className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-mintlight">{i.label}</Link>
                ))}
                <button onClick={logout} className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50">Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden sm:inline-flex px-4 py-2 rounded-full text-sm font-bold text-deep hover:bg-mintlight transition">Log in</Link>
            <Link href="/signup" className="px-3 sm:px-4 py-2 rounded-full text-[13px] sm:text-sm font-bold bg-primary text-white hover:bg-primarydark shadow-pop transition whitespace-nowrap"><span className="sm:hidden">Sign up free</span><span className="hidden sm:inline">Create free account</span></Link>
          </div>
        )}
        <button className="lg:hidden w-10 h-10 grid place-items-center rounded-full hover:bg-mintlight text-xl" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>☰</button>
      </div>
      {open && (
        <nav className="lg:hidden border-t border-mintlight bg-white px-4 py-3 space-y-1 pop-in" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`block px-3 py-2.5 rounded-xl font-semibold ${isActive(l.href) ? 'bg-mint text-deep' : 'hover:bg-mintlight'}`}>{l.label}</Link>
          ))}
          {!user && <Link href="/login" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-xl font-semibold hover:bg-mintlight">Log in / Sign up</Link>}
          {user && <><Link href="/profile" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-xl font-semibold hover:bg-mintlight">Profile</Link><Link href="/settings" onClick={() => setOpen(false)} className="block px-3 py-2.5 rounded-xl font-semibold hover:bg-mintlight">Settings</Link></>}
        </nav>
      )}
    </header>
  );
}
