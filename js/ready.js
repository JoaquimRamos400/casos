// Preparação: de 0 a 100% por matéria, a partir das respostas guardadas. É o domínio das perguntas desta página e não a probabilidade de passar num teste real.
import { sessions, btn } from './ui.js';
import { ui } from './apt.js';
import { SIZE } from './aptbank.js';
import { CONCEPTS } from './concepts.js';
import { esc, nota } from './core.js';
const W = [0, .6, .8, 1], DAY = 864e5, mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
export const FAMS = ['tab', 'vf', 'ded', 'arg', 'mat', 'fig', 'seq', 'age', 'ord', 'ver', 'ing', 'sit'], MATHS = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10'];
// Quantas respostas enchem a rodinha. Com menos, o que falta conta como zero.
const need = k => FAMS.includes(k) ? Math.min(20, SIZE[k] || 20) : k.startsWith('c_') ? 3 : k.startsWith('X_') ? 6 : k === 'S1' ? 5 : 12;
const gapOf = k => k.startsWith('c_') ? 1 : 7;
// Cada resposta: t ou f matéria, l nível, ok, s segundos, g alvo, c hipótese de acertar ao acaso, id pergunta escrita à mão, dk «não sei» ou sem resposta.
let memo = { n: -1, last: 0, o: {} };
function answers(k) { const S = sessions(); if (memo.n !== S.length || memo.last !== S.at(-1)?.at) { const o = {}; for (const s of S) for (const i of [...(s.items || []), ...(s.q || [])]) if (i) (o[i.t || i.f] ||= []).push({ ...i, at: s.at }); memo = { n: S.length, last: S.at(-1)?.at, o }; } return memo.o[k] || []; }
// Uma pergunta escrita à mão que se repete cedo só mede a memória: volta a contar passados uns dias.
function counted(k) { const out = new Map(), plain = []; for (const a of answers(k)) { if (!a.id) { plain.push(a); continue; } const o = out.get(a.id); if (o && a.at - o.at < gapOf(k) * DAY * .8) continue; out.delete(a.id); out.set(a.id, a); } return out.size ? [...out.values()] : plain; }
export const value = a => { const w = a.id ? 1 : W[a.l] ?? 1, r = a.g ? a.s / a.g : 1; return a.ok ? w * (r <= 1.15 ? 1 : r <= 2 ? .8 : .6) : a.dk || !a.c ? 0 : -w * a.c / (1 - a.c); };
export function stat(k) { const n = need(k), l = counted(k).slice(-n), r = l.filter(a => !a.dk && a.g).map(a => a.s / a.g).sort((x, y) => x - y); return { k, need: n, n: l.length, ok: l.filter(a => a.ok).length, pct: Math.max(0, Math.min(100, Math.round(100 * l.reduce((t, a) => t + value(a), 0) / n))), slow: r.length >= 5 ? r[Math.floor(r.length / 2)] : null }; }
export const pct = k => stat(k).pct;
// Notas de 1 a 5: contam as últimas cinco.
const marks = l => Math.round(100 * l.slice(-5).reduce((t, v) => t + (v - 1) / 4, 0) / 5);
export const drillPct = d => marks(sessions().filter(s => s.drill === d).map(s => Object.values(s.skills || {})[0]).filter(v => v != null).map(v => Math.max(1, v)));
export const skillPct = k => marks(sessions().map(s => s.skills?.[k]).filter(v => v != null).map(v => Math.max(1, v)));
export const conceptPct = k => { const c = CONCEPTS[k], q = pct('c_' + k); return c.ex ? Math.round((q + pct(c.ex)) / 2) : c.sk ? Math.round((q + drillPct(c.sk)) / 2) : q; };
export const all = l => Math.round(mean(l));
export const formatPct = F => Math.round(F.reduce((t, [k, n]) => t + pct(k) * n, 0) / F.reduce((t, x) => t + x[1], 0));
export const SPRINT = [['seq', 12], ['mat', 12], ...['A2', 'A3', 'A4', 'A5', 'A6', 'B1', 'B2', 'B3', 'B4', 'B6', 'B7', 'B8'].map(k => [k, 3])];
export const ring = (p, big) => '<span class="ring' + (big ? ' rbig' : '') + '" role="img" aria-label="' + p + '%"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="rt" cx="18" cy="18" r="15.5"/>' + (p ? '<circle class="rp" cx="18" cy="18" r="15.5" pathLength="100" stroke-dasharray="' + p + ' 100"/>' : '') + '</svg><b>' + p + '%</b></span>';
export const note = k => { const s = stat(k); return s.n ? s.ok + ui(' certas nas últimas ', ' right in the last ') + s.n + (s.slow ? '. ' + (s.slow > 1.15 ? ui('Demoras ', 'You take ') + nota(s.slow) + ui(' vezes o tempo-alvo', ' times the target time') : ui('Dentro do tempo', 'Within the time')) : '') + '.' : ui('Por começar.', 'Not started.'); };
const how = () => '<details><summary>' + ui('Como se calcula', 'How it is worked out') + '</summary><p>' + ui('Contam as tuas últimas respostas de cada tipo: 20 nos testes, 12 nas contas. Enquanto não houver tantas, as que faltam valem zero. Uma resposta certa vale mais em níveis difíceis e um pouco menos se demorares demais. Nas perguntas com opções, um erro desconta um pouco, para que responder ao acaso não faça subir a rodinha. «Não sei» não desconta nada.', 'Your latest answers of each type count: 20 in the tests, 12 in the sums. Until there are that many, the missing ones are worth zero. A right answer is worth more at harder levels and a little less if you take too long. In questions with options, a mistake costs a little, so that guessing does not raise the ring. “I don’t know” costs nothing.') + '</p><p>' + ui('As perguntas de inglês, de argumentos e de situações são poucas e repetem-se. Uma repetida só volta a contar passada uma semana; nos conceitos, no dia seguinte.', 'The English, argument and work-situation questions are few and come up again. A repeated one only counts again after a week; for concepts, on the next day.') + '</p><p>' + ui('A percentagem mede as perguntas desta página. Não é a probabilidade de passares num teste real, porque as empresas não publicam notas de corte.', 'The percentage measures the questions on this page. It is not your chance of passing a real test, because companies do not publish pass marks.') + '</p></details>';
// Painel do topo: rodinha grande, o mais fraco e onde se demora mais. list = [[chave, nome, percentagem, estatística?]]
export function panel({ title, p, list, a, first = '', acts = '' }) {
  const any = list.some(x => (x[3] || {}).n || x[2] > 0), weak = [...list].sort((x, y) => x[2] - y[2])[0], slow = list.filter(x => x[3]?.slow > 1.15).sort((x, y) => y[3].slow - x[3].slow)[0];
  return '<div class="ready">' + ring(p, 1) + '<div><h2>' + title + '</h2><p>' + (any ? ui('O teu ponto mais fraco: ', 'Your weakest point: ') + esc(weak[1]) + ', ' + weak[2] + '%. ' + (slow ? ui('Onde demoras mais: ', 'Where you take longest: ') + esc(slow[1]) + ', ' + nota(slow[3].slow) + ui(' vezes o tempo-alvo.', ' times the target time.') : '') : ui('Ainda não respondeste a nada, por isso está tudo a 0%. Sobe à medida que acertas.', 'You have not answered anything yet, so everything is at 0%. It rises as you get answers right.')) + '</p><p class="acts">' + first + (a ? btn(a, ui('Treinar o mais fraco', 'Train the weakest'), first ? '' : 'main', weak[0]) : '') + acts + '</p>' + how() + '</div></div>';
}
