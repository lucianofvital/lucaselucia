const prefix = 'lucas-lucia-';
const version = prefix + 'familia-v4';
const files = [
  './', './index.html', './album.html', './admin.html', './style.css', './cinema.css?v=4',
  './manifest.webmanifest', './js/app.js?v=4', './js/cinema.js?v=4', './js/story.js?v=4',
  './app.css?v=4','./js/navigation.js?v=4','./js/gifts.js?v=4','./js/wall.js?v=4','./js/community.js?v=4','./js/album.js?v=4',
  './js/shared-photo.js', './js/gallery.js',
  './js/integrations.js?v=4', './js/config.js', './js/config.js?v=4', './js/demo.js', './js/participar.js?v=4',
  './js/album.js', './js/admin.js', './assets/gsap.min.js', './assets/ScrollTrigger.min.js',
  './assets/selo.svg', './assets/app-192.png', './assets/app-512.png',
  './assets/fonts/latin-0.woff2', './assets/fonts/latin-1.woff2',
  './assets/fonts/latin-2.woff2', './assets/fonts/latin-4.woff2',
  './assets/capa.webp', './assets/capa-mobile.webp', './assets/original-1.webp',
  './assets/original-2.webp', './assets/original-3.webp', './assets/original-4.webp',
  './assets/olinda.webp', './assets/mar.webp', './assets/promessas.webp',
  './assets/ensaio.webp', './assets/risadas.webp', './assets/despedida.webp',
  './assets/uma-historia-a-dois.mp3', './print/qr-album.svg', './print/qr-album.pdf', './print/qr-album-sangria.pdf'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin ||
      !url.href.startsWith(self.registration.scope) || request.headers.has('range')) return;

  event.respondWith((async () => {
    const cache = await caches.open(version);
    if (request.mode === 'navigate') {
      try { return await fetch(request); }
      catch {
        return (await cache.match(request,{ignoreSearch:true})) ||
          new Response('Esta página precisa de conexão para abrir.',{status:503});
      }
    }
    return (await cache.match(request)) || fetch(request);
  })());
});
