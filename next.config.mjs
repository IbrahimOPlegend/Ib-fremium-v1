/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // Generated previews (prompt thumbnails) come from the Pollinations CDN.
    remotePatterns: [{ protocol: 'https', hostname: 'image.pollinations.ai' }],
  },
};
export default nextConfig;
