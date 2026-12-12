import Gallery from '@/components/Gallery';
export const metadata = { title: 'My Creations — IB AI' };
export default function Page() {
  return <Gallery scope="mine" title="My Creations" subtitle="Every image you generate on this device or account. Download, share, or toggle visibility anytime. Create an account to keep them across devices." emptyTitle="No creations yet" emptyText="Your generated images will live here. Try a suggested prompt on the home page — it takes about 20 seconds on the free model." />;
}
