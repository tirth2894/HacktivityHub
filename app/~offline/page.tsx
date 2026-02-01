'use client';  // ← Add this line first!

import { useCallback } from 'react'; // optional, if you want memoized handler

export default function Offline() {
  const handleReload = useCallback(() => {
    window.location.reload();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900 text-white">
      <h1 className="text-4xl font-bold mb-4">You`&apos;re Offline</h1>
      <p className="text-lg mb-6 text-center max-w-md">
        HacktivityHub needs an internet connection to load latest reports, submissions and leaderboards.
      </p>
      <p className="text-sm opacity-70">Some cached content may still be available.</p>
      <button
        onClick={handleReload}
        className="mt-6 px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-500"
      >
        Try Reconnecting
      </button>
    </div>
  );
}