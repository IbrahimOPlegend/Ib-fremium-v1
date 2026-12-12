import Gallery from '@/components/Gallery';
export const metadata = { title: 'Favorites — IB AI' };
export default function Page() {
  return <Gallery scope="favorites" title="Favorites" subtitle="Images you loved, in one place. Tap the heart on any image to add or remove it." emptyTitle="No favorites yet" emptyText="Tap ♡ on any creation — yours or the community's — and it will be saved here for quick access." showFilters={false} />;
}
