// app/sw.ts
/// <reference lib="WebWorker" />

import { defaultCache } from '@serwist/next/worker';
import type { PrecacheEntry, SerwistGlobalConfig } from 'serwist';
import { CacheFirst, NetworkFirst, Serwist, StaleWhileRevalidate } from 'serwist';

// This declares the value of self.__SW_MANIFEST to TypeScript.
// It's the injection point where @serwist/next (via webpack plugin) injects
// the actual list of pre-built assets (JS chunks, CSS, static files, etc.).
declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,

  // Use defaultCache for good out-of-the-box runtime behavior
  // (you can override/extend it below)
  runtimeCaching: [
    ...defaultCache,

    // Optional: override or add your own strategies
    // Aggressive cache for static assets
    {
      matcher: ({ request }) =>
        request.destination === 'style' ||
        request.destination === 'script' ||
        request.destination === 'font' ||
        (request.destination === 'image' && !request.url.includes('/api/')),
      handler: new CacheFirst({
        cacheName: 'static-resources',
        // plugins: [expirationPlugin, etc.] if needed later
      }),
    },

    // API calls → try network first, fallback to cache
    {
      matcher: ({ url }) => url.pathname.startsWith('/api/'),
      handler: new NetworkFirst({
        cacheName: 'api-responses',
        networkTimeoutSeconds: 10,
      }),
    },

    // Navigation requests (pages/app shell) → stale-while-revalidate
    {
      matcher: ({ request }) =>
        request.mode === 'navigate' && request.destination === 'document',
      handler: new StaleWhileRevalidate({
        cacheName: 'pages',
      }),
    },
  ],

  // Optional: fallback for failed navigations (offline page)
  fallbacks: {
    entries: [
      {
        url: '/offline',
        matcher({ request }) {
          return request.destination === 'document';
        },
      },
    ],
  },
});

serwist.addEventListeners();