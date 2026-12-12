export const metadata = { title: 'Terms of Service — IB AI' };
const H = ({ children }: any) => <h2 className="text-xl font-extrabold mt-10 mb-2">{children}</h2>;
const P = ({ children }: any) => <p className="text-[15px] text-ink/80 leading-relaxed">{children}</p>;
export default function Page() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Terms of Service</h1>
      <p className="text-sm text-muted mt-2">Last updated: {new Date().getFullYear()} · IB AI — Imagination Without Limits</p>
      <P>Welcome to IB AI. By using this service you agree to these terms. If you do not agree, please do not use IB AI.</P>
      <H>1. The service</H>
      <P>IB AI provides free AI image generation through third-party or self-hosted models (by default FLUX via Pollinations; Hugging Face and OpenAI are supported alternatives). Basic generation is free without an account or payment. Optional accounts add cross-device history and settings. Generation is provided &ldquo;as available&rdquo; — free-tier capacity is limited and may be queued, rate-limited, or temporarily unavailable (see the About page for honest limits).</P>
      <H>2. Acceptable use</H>
      <P>You agree not to: generate sexual content involving minors, non-consensual intimate imagery, or content that sexualizes real identifiable people; impersonate others deceptively; generate content intended to defraud, harass, or infringe others&apos; rights; attempt to overload, scrape, or bypass rate limits; or use IB AI to violate any law. We may refuse prompts, remove content, and suspend abusive guests or accounts.</P>
      <H>3. Your content &amp; images</H>
      <P>You retain control of images you generate: download, keep private, share publicly, or delete them. By making an image public you grant IB AI a non-exclusive license to display it in the gallery and serve it at its share link. IB AI claims no ownership of your prompts or images. AI outputs may resemble existing works or people by chance; check the model provider&apos;s terms before commercial use.</P>
      <H>4. Accuracy &amp; rights</H>
      <P>AI-generated images are synthetic and may contain artifacts or inaccuracies. They are not photographs of real events. IB AI is not responsible for how you use generated content; you are responsible for ensuring your use respects the rights of others and applicable law, including labeling synthetic media where required.</P>
      <H>5. Accounts</H>
      <P>Accounts are optional and free. Keep your password confidential; you are responsible for activity under your account. Provide accurate information. We may suspend accounts that abuse the service. You may delete your account at any time in Settings, which permanently removes your data and images.</P>
      <H>6. Fair use &amp; availability</H>
      <P>To keep the free service sustainable for everyone, IB AI applies fair-use rate limiting. Limits may change as model capacity changes. IB AI may modify, suspend or discontinue features, or switch model providers, at any time.</P>
      <H>7. Disclaimers &amp; liability</H>
      <P>The service is provided &ldquo;as is&rdquo; without warranties of any kind. To the maximum extent permitted by law, IB AI is not liable for indirect or consequential damages arising from use of the service or generated content.</P>
      <H>8. Changes</H>
      <P>We may update these terms; material changes will be posted here. Continued use constitutes acceptance.</P>
    </div>
  );
}
