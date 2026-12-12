import Link from 'next/link';
import Logo from './Logo';
export default function Footer() {
  return (
    <footer className="bg-deep text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid gap-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 text-mint/80 text-sm leading-relaxed max-w-sm">Imagination Without Limits. IB AI turns words into images — free for everyone, with honest, transparent model limits. No subscription. No paywall for basic creation.</p>
        </div>
        <div>
          <h3 className="font-bold text-sm tracking-wide text-mint mb-3">CREATE</h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" href="/">Generate images</Link></li>
            <li><Link className="hover:text-white" href="/explore">Explore community</Link></li>
            <li><Link className="hover:text-white" href="/creations">My Creations</Link></li>
            <li><Link className="hover:text-white" href="/favorites">Favorites</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-sm tracking-wide text-mint mb-3">IB AI</h3>
          <ul className="space-y-2 text-sm text-white/80">
            <li><Link className="hover:text-white" href="/about">About &amp; free-tier limits</Link></li>
            <li><Link className="hover:text-white" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-white" href="/terms">Terms of Service</Link></li>
            <li><Link className="hover:text-white" href="/settings">Settings</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-mint/60">© {new Date().getFullYear()} IB AI · Imagination Without Limits · Images are AI-generated — check model-provider terms before commercial use.</div>
    </footer>
  );
}
