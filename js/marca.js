// Marcador do livro: guarda sozinho o parágrafo que está no topo do ecrã e volta lá. Fica junto do progresso, por isso é o mesmo no computador e no iPad.
import { S, put } from './store.js';
import { ui } from './apt.js';
import { book } from './livro.js';
export const marca = () => S.data.prefs?.livro;
// Os blocos têm a mesma ordem nas duas línguas e em qualquer tamanho de ecrã: guarda-se o número do bloco e não a altura.
const zona = () => document.querySelector('[data-cap]'), blocos = z => [...z.querySelectorAll('h2,h3,p:not(.bk-fita),figure,table,li')], TOPO = 90, ESPERA = 6000;
let t = 0, desde = 0, el = null, tocou = false;
export const onde = l => { const m = marca(), c = m && book(l).find(x => x.id === m.c); return c ? c.t + (m.a ? ': ' + (c.a?.find(a => a.id === m.a)?.t || '') : '') : ''; };
function grava() {
  const z = zona(); if (!z || z !== el || !tocou) return; const falta = ESPERA - (Date.now() - desde); if (falta > 0) { clearTimeout(t); t = setTimeout(grava, falta); return; }
  const B = blocos(z), fim = scrollY + innerHeight >= document.documentElement.scrollHeight - 4; let i = B.findIndex(b => b.getBoundingClientRect().bottom > TOPO); if (i < 0) i = B.length - 1;
  // Numa página que não chega a rolar, ou no fim do capítulo, conta o que está à vista.
  if (fim) i = Math.max(i, B.findIndex(b => b.getBoundingClientRect().top > innerHeight * .35)); const m = marca(), c = z.dataset.cap; if (m && m.c === c && m.i === i) return;
  put('prefs', 'livro', { c, i, a: B[i]?.closest('article')?.id || '', at: Date.now() });
}
// Chamado quando um capítulo aparece. Com ir, salta para o marcador e mostra a fita.
export function seguir(ir) {
  const z = zona(), m = marca(); clearTimeout(t); el = z; desde = Date.now(); tocou = false; if (!z) return;
  if (m?.c === z.dataset.cap) { const b = blocos(z)[m.i], p = b?.closest('ol,ul') || b; if (p) { const f = document.createElement('p'); f.className = 'bk-fita'; f.textContent = ui('Ficaste aqui', 'You stopped here'); p.before(f); if (ir) requestAnimationFrame(() => { (b.tagName === 'LI' ? b : f).scrollIntoView({ block: 'start' }); }); } }
  // Abrir o capítulo só para espreitar não mexe no marcador: é preciso ficar uns segundos ou descer na página.
  t = setTimeout(() => { if (el === z) { tocou = true; grava(); } }, ir ? 45000 : 20000);
}
addEventListener('scroll', () => { const z = zona(); if (!z || z !== el || Date.now() - desde < 700) return; tocou = true; clearTimeout(t); t = setTimeout(grava, 900); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) grava(); });
// Do telemóvel para o computador e de volta vale a leitura mais recente.
export function juntaMarca(m) { if (!m || typeof m !== 'object' || !/^[a-z]{1,20}$/.test(m.c) || !Number.isInteger(m.i) || m.i < 0 || m.i > 2000 || !(m.at > 0 && m.at < Date.now() + 864e5) || !/^[\w-]{0,30}$/.test(m.a || '')) return false; if (marca()?.at >= m.at) return false; put('prefs', 'livro', { c: m.c, i: m.i, a: m.a || '', at: m.at }); return true; }
