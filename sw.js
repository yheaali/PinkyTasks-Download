// يحفظ ملفات التطبيق على الجوال حتى يفتح بدون إنترنت.
// tool/build_web.py يعبّئ VERSION و FILES تلقائياً مع كل بناء.
const VERSION = '9c1d3af4d274';
const FILES = ["./", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/FontManifest.json", "assets/assets/fonts/BalooBhaijaan2-Bold.ttf", "assets/assets/fonts/BalooBhaijaan2-ExtraBold.ttf", "assets/assets/fonts/BalooBhaijaan2-Medium.ttf", "assets/assets/fonts/BalooBhaijaan2-Regular.ttf", "assets/assets/fonts/BalooBhaijaan2-SemiBold.ttf", "assets/fonts/MaterialIcons-Regular.otf", "assets/fonts/fallback/Roboto-Regular.ttf", "assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js", "assets/packages/material_ui/shaders/ink_sparkle.frag", "assets/shaders/ink_sparkle.frag", "assets/shaders/stretch_effect.frag", "canvaskit/canvaskit.js", "canvaskit/canvaskit.wasm", "favicon.png", "flutter.js", "flutter_bootstrap.js", "icons/Icon-192.png", "icons/Icon-512.png", "icons/apple-touch-icon.png", "main.dart.js", "manifest.json"];
const APP = 'pinky-app-' + VERSION;
const FONTS = 'pinky-fonts'; // خطوط الإيموجي من Google، تُحفظ عند أول استعمال

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(APP);
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('pinky-app-') && key !== APP) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (url.hostname === 'fonts.gstatic.com') {
    e.respondWith((async () => {
      const cache = await caches.open(FONTS);
      const hit = await cache.match(request.url);
      if (hit) return hit;
      const res = await fetch(request);
      if (res.ok) await cache.put(request.url, res.clone());
      return res;
    })());
    return;
  }

  if (url.href.startsWith(self.registration.scope)) {
    const key = request.mode === 'navigate' ? './' : request;
    e.respondWith((async () => {
      const cache = await caches.open(APP);
      return (await cache.match(key, { ignoreSearch: true })) || fetch(request);
    })());
  }
});
