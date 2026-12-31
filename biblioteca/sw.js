// Service worker público: só a casca do app. Nenhum conteúdo do livro vai no pacote;
// capítulos e imagens chegam depois da validação, por URLs assinadas, e ficam
// guardados neste aparelho no cache "escuta-conteudo-v1" para leitura offline.
const CACHE = 'escuta-biblioteca-v4';
const CACHE_CONTEUDO = 'escuta-conteudo-v1';
const CASCA = ['./', 'index.html', 'css/app.css?v=20261231-redesign1', 'js/capas.js?v=20261231-redesign1', 'js/app.js?v=20261231-redesign1', 'manifest.webmanifest',
  'data/volumes.json', '../icons/icon-192.png', '../icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(CASCA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== CACHE_CONTEUDO).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; // Edge Functions e URLs assinadas: rede
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(resp => {
      const copia = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return resp;
    }).catch(() => caches.match('index.html'))));
});
