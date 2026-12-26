// Guarda a aplicação inteira no telemóvel, para abrir sem internet. VERSAO e FICHEIROS são postos por montar.mjs.
const VERSAO = 'casos-1514cf7029', FICHEIROS = ["./","entrevistador.html","estilo.css","manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png","js/apt.js","js/aptbank.js","js/aptroom.js","js/casekit.js","js/cases.js","js/cases_pt.js","js/cases_pt_a.js","js/cases_pt_b.js","js/cases_x1.js","js/cases_x1_pt.js","js/cases_x2.js","js/cases_x2_pt.js","js/cases_x3.js","js/cases_x3_pt.js","js/conceitos.js","js/concepts.js","js/core.js","js/entrevistador.js","js/exhibits.js","js/exhibits_pt.js","js/livro.js","js/livro_fig.js","js/livro_texto.js","js/marca.js","js/math.js","js/math_pt.js","js/movel.js","js/partes.js","js/passar.js","js/ready.js","js/rubrics.js","js/sizing.js","js/sizing_pt.js","js/store.js","js/ui.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(FICHEIROS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('casos-') && x !== VERSAO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const alvo = e.request.mode === 'navigate' && !/\.pdf$|entrevistador/.test(e.request.url.split('#')[0]) ? './' : e.request;
  e.respondWith(caches.open(VERSAO).then(c => c.match(alvo, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
