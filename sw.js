/* Service worker: guarda as telas do app para abrir rápido e confere versão nova a cada abertura.
   Dados da Central (POST) nunca ficam em cache: sempre vêm na hora. */
const VERSAO = 'collab-v0.5.1';
const ARQUIVOS = ['./', 'index.html', 'app.css', 'app.js', 'pedidos.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // rede primeiro (pega a versão nova), cache se estiver sem internet
  e.respondWith(fetch(r).then(res => {
    const copia = res.clone();
    caches.open(VERSAO).then(c => c.put(r, copia));
    return res;
  }).catch(() => caches.match(r).then(x => x || caches.match('index.html'))));
});
