import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ToastProvider } from '@/components/Toast';

export const metadata: Metadata = {
  title: 'IB AI — Imagination Without Limits | Free AI Image Generator',
  description: 'Turn your imagination into images. Describe anything, create everything — photorealistic, anime, 3D, cinematic art and more. Free AI image generation with IB AI.',
  keywords: ['IB AI', 'AI image generator', 'free image generator', 'text to image', 'FLUX'],
  openGraph: { title: 'IB AI — Imagination Without Limits', description: 'Describe anything. Create everything. Free AI images.', type: 'website' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-bgsoft text-ink">
        <ToastProvider>
          <Navbar />
          <main className="flex-1 w-full">{children}</main>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
