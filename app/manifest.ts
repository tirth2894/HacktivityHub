// app/manifest.ts
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HacktivityHub',
    short_name: 'HackHub',
    description: 'Security research, bug bounties & hacktivity platform',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#3b82f6',
    icons: [
      { src: '/favicon-4.png', sizes: '192x192', type: 'image/png' },
      { src: '/favicon-4.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}