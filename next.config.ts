// next.config.ts
import type { NextConfig } from 'next';
import withSerwistInit from '@serwist/next';

// You can generate a random revision or use git commit hash for cache busting
const revision = crypto.randomUUID();  // or use process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0,7) || 'dev'

const withSerwist = withSerwistInit({
  // Where your service worker source file lives
  swSrc: 'app/sw.ts',          // we'll create this next
  // Where the built service worker goes (must be in public/)
  swDest: 'public/sw.js',

  // Optional but recommended
  disable: process.env.NODE_ENV === 'development',
  // Precache the offline fallback page if you create one
  additionalPrecacheEntries: [
    { url: '/~offline', revision },   // we'll create app/~offline/page.tsx or similar
    // { url: '/', revision },         // usually not needed, but can force root
  ],
  // Helpful during dev + production
  reloadOnOnline: true,
  cacheOnNavigation: true,
});


const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default withSerwist(nextConfig);
