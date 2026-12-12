export const metadata = { title: 'Privacy Policy — IB AI' };
const H = ({ children }: any) => <h2 className="text-xl font-extrabold mt-10 mb-2">{children}</h2>;
const P = ({ children }: any) => <p className="text-[15px] text-ink/80 leading-relaxed">{children}</p>;
export default function Page() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <h1 className="text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
      <p className="text-sm text-muted mt-2">Last updated: {new Date().getFullYear()} · IB AI — Imagination Without Limits</p>
      <P>IB AI is designed so you can create without an account. This policy explains exactly what we store, why, and the control you keep.</P>
      <H>1. What we collect</H>
      <P><b>Prompts &amp; images.</b> When you generate, your prompt and the resulting image are sent to the configured AI model provider (by default, Pollinations FLUX; operators may configure Hugging Face or OpenAI) and stored on IB AI&apos;s server so you can download, revisit, favorite or delete the work. <b>Account data (optional).</b> If you sign up: your name, email, a salted scrypt hash of your password (never the password itself), or your Google subject identifier if you use Google sign-in. <b>Guest sessions.</b> A random httpOnly cookie links your guest creations to your browser. <b>Technical data.</b> IP addresses are used transiently for rate limiting and abuse prevention.</P>
      <H>2. Public vs private</H>
      <P>Each image has a visibility you choose (default configurable in Settings; guests default to public so the community gallery can grow, and can switch any image to private). Public images and their prompts are visible to anyone. Private images are served only to their owner — links to private images return &ldquo;not found&rdquo; for everyone else. Deleting an image removes the file and its record.</P>
      <H>3. Sharing with providers</H>
      <P>Prompts are transmitted to the image-model provider solely to generate your image. Do not put personal data, secrets, or other people&apos;s private information in prompts. Prompt enhancement sends your prompt text to a text model under the same rule.</P>
      <H>4. Cookies</H>
      <P>We use one essential httpOnly session cookie (and a short-lived OAuth state cookie during Google sign-in). No advertising trackers, no cross-site tracking pixels.</P>
      <H>5. Your rights &amp; controls</H>
      <P>From Settings you can export your account data as JSON, change defaults, and delete your account — which permanently deletes your profile and all your images. Guests can delete individual images from My Creations. To request removal of guest data, delete the images; the guest cookie can be cleared by clearing browser cookies for this site.</P>
      <H>6. Security</H>
      <P>Passwords are hashed with scrypt and per-user salts. Sessions are httpOnly cookies with SameSite=Lax (Secure in production). API keys live only in server environment variables, never in browser code. Rate limiting and prompt-safety checks protect the free generation capacity. No system is perfectly secure; use a unique password.</P>
      <H>7. Children</H>
      <P>IB AI is not directed at children under 13 (or the minimum age in your jurisdiction). Do not submit prompts involving sexualization of minors — these are blocked and may be logged for safety review.</P>
      <H>8. Changes</H>
      <P>If this policy changes materially, the new version will be posted here with an updated date. Continued use after changes constitutes acceptance.</P>
    </div>
  );
}
