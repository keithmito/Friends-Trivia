// Lets the game install as an app. Always tries the network first, so friends
// never get stuck on an old version; the saved copy is only used when offline.
const CACHE = 'friends-trivia-v3';
const SHELL = ['/', '/styles.css', '/js/app.js', '/js/game.js', '/js/sound.js', '/js/flags.js', '/js/confetti.js',
  '/fonts/bricolage-latin.woff2', '/manifest.webmanifest', '/icons/icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Only this site's own files; never the game API, Supabase or flag images.
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          const key = e.request.mode === 'navigate' ? '/' : e.request;
          caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request.mode === 'navigate' ? '/' : e.request)),
  );
});
