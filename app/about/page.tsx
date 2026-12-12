import Link from 'next/link';
import Logo from '@/components/Logo';
export const metadata = { title: 'About IB AI — Imagination Without Limits', description: 'What IB AI is, how free generation works, and honest model limits.' };

export default function Page() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <Logo />
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-6">Imagination Without Limits.</h1>
      <p className="text-lg text-muted mt-4 leading-relaxed">IB AI turns words into images. Type anything — a photograph, a painting, a character, a dream — and a real AI image model paints it for you, free. No subscription, no paywall, no sign-up required to start.</p>

      <div className="grid sm:grid-cols-3 gap-4 mt-10">
        {[['Modern', 'A calm, fast interface built for phones first — including low-end Android devices.'], ['Creative', 'Ten art styles plus fully custom prompts. If you can describe it, IB AI can try to draw it.'], ['Honest', 'Free means free-tier models with real limits. We tell you exactly what they are, below.']].map(([t, b]) => (
          <div key={t} className="bg-white rounded-3xl border border-mint shadow-pop p-6"><h2 className="font-extrabold text-deep">{t}</h2><p className="text-sm text-muted leading-relaxed mt-2">{b}</p></div>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold">How generation works</h2>
        <p className="text-muted leading-relaxed mt-3 text-[15px]">Your prompt is checked for safety, combined with your chosen style, and sent securely from IB AI&apos;s server to an image model. The model returns real pixels — never a stock photo, never a pre-made template pretending to be AI. IB AI then stores the image so you can download it, favorite it, share it, or make it public in the community gallery.</p>
        <p className="text-muted leading-relaxed mt-3 text-[15px]">The default model is <b className="text-ink">FLUX via Pollinations</b>, a free, no-key service. IB AI&apos;s architecture is deliberately modular: Hugging Face and OpenAI providers are built in and can be switched with one environment variable as more compute is funded. Nothing about the interface changes — only the engine underneath.</p>
      </section>

      <section className="mt-10 bg-deep text-white rounded-[28px] p-7 sm:p-9">
        <h2 className="text-2xl font-extrabold">Honest free-tier limits</h2>
        <ul className="mt-4 space-y-3 text-[15px] text-mint/90 leading-relaxed list-none">
          <li>✦ <b className="text-white">Generation speed &amp; caps:</b> Pollinations&apos; free anonymous tier allows roughly <b className="text-white">1 image every 45 seconds per IP</b> (cached/similar prompts can return faster). IB AI automatically respects that limit with retries — a 4-image batch may therefore take a few minutes on the free tier. Adding a free <code>POLLINATIONS_KEY</code> raises the cap instantly.</li>
          <li>✦ <b className="text-white">Fair-use brakes:</b> IB AI also adds gentle anti-abuse limits (a few seconds between batches, a generous hourly cap) so one person or bot can&apos;t starve everyone else. These protect the free models; they are not a paywall.</li>
          <li>✦ <b className="text-white">Prompt enhancement:</b> uses an AI text model when available; if that free endpoint is rate-limited, IB AI falls back to a built-in enhancer that adds lighting, composition and detail language. You can always edit the result.</li>
          <li>✦ <b className="text-white">Availability:</b> if the free provider is saturated, you may see a &ldquo;busy&rdquo; message. IB AI never pretends capacity is infinite — retry in a minute, or an operator can point IB AI at a paid/Hugging Face key instantly.</li>
          <li>✦ <b className="text-white">Storage:</b> images are stored losslessly as generated (JPEG/PNG). On this deployment storage is a server disk; production operators should move to object storage (Supabase Storage / S3) — see the deployment guide in the project README.</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-extrabold">What you can create</h2>
        <p className="text-muted leading-relaxed mt-3 text-[15px]">Photorealistic scenes, anime, 3D renders, digital paintings, cinematic stills, fantasy art, landscapes, architecture, product photography, characters, wallpapers, abstract art, logos and illustrations, concept art and educational visuals — in square, portrait, landscape, wide or vertical formats. Describe almost anything within safety rules; IB AI&apos;s filters block sexual content involving minors and clearly illegal requests, and upstream models enforce their own policies.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="px-6 py-3 rounded-full bg-primary text-white font-bold hover:bg-primarydark">Start creating — free</Link>
          <Link href="/explore" className="px-6 py-3 rounded-full bg-white border border-mint font-bold text-deep">See community creations</Link>
        </div>
      </section>

      <section className="mt-12 text-sm text-muted leading-relaxed">
        <h2 className="text-xl font-extrabold text-ink">Your images &amp; rights</h2>
        <p className="mt-2">You keep control: every image starts with the visibility you choose, and you can make it private, public, or delete it at any time. Public images are visible to anyone with the link. Before using generated images commercially, check the terms of the model provider that produced them (shown on each image&apos;s detail page). See our <Link className="underline font-semibold text-deep" href="/terms">Terms</Link> and <Link className="underline font-semibold text-deep" href="/privacy">Privacy Policy</Link>.</p>
      </section>
    </div>
  );
}
