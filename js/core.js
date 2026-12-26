// Utilidades partilhadas: sorteio com semente, formatos, leitura de números e classificação de erros.
export function RNG(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = { seed, f,
    int: (lo, hi, step = 1) => lo + step * Math.floor(f() * (Math.floor((hi - lo) / step + 1e-9) + 1)),
    pick: a => a[Math.floor(f() * a.length)],
    chance: p => f() < p,
    shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  return r;
}
export const newSeed = () => Math.floor(Math.random() * 2 ** 31);
export const round = (x, d = 0) => { const k = 10 ** d; return Math.round((x + Number.EPSILON * Math.sign(x)) * k) / k; };
// Língua dos conteúdos: muda a escrita dos números e o texto dos casos. Os sorteios são iguais nas duas.
let L = 'en';
export const lang = () => L;
export const setLang = l => { L = l === 'pt' ? 'pt' : 'en'; };
export const inLang = (l, f) => { const o = L; setLang(l || o); try { return f(); } finally { L = o; } };
export const num = (x, d = 2) => { const v = round(x, d); return L === 'pt' ? v.toLocaleString('pt-PT', { maximumFractionDigits: d }).replace(/\s/g, ' ') : v.toLocaleString('en-US', { maximumFractionDigits: d }); };
export function big(x, d = 2) {
  const s = x < 0 ? '-' : '', a = Math.abs(x), pt = L === 'pt';
  if (a >= 1e9) return s + num(a / 1e9, d) + (pt ? ' mil M' : 'B');
  if (a >= 1e6) return s + num(a / 1e6, d) + (pt ? ' M' : 'M');
  if (a >= 1e4) return s + num(a / 1e3, d) + (pt ? ' mil' : 'K');
  return s + num(a, d);
}
export const eur = (x, d = 2) => L === 'pt' ? (x < 0 ? '-' : '') + (s => /M$/.test(s) ? s + '€' : s + ' €')(big(Math.abs(x), d)) : (x < 0 ? '-€' : '€') + big(Math.abs(x), d);
// Milhares de euros escritos como se diz: 380 mil €, 6,8 M€.
export const mil = (x, d = 2) => Math.abs(x) >= 1e3 && Math.abs(round(x, d) % 10) < 1e-9 ? eur(round(x, d) * 1e3) : num(x, d) + ' mil €';
export const pct = (x, d = 1) => num(x, d) + '%';
// Volta a sortear até as condições passarem. As condições são as validações do exercício.
export function draw(r, make, max = 400) {
  for (let i = 0; i < max; i++) { const o = make(r); if (o) return o; }
  throw new Error('sorteio sem solução');
}
const SUF = { k: 1e3, mil: 1e3, thousand: 1e3, m: 1e6, mm: 1e6, mn: 1e6, million: 1e6, millions: 1e6, 'milhão': 1e6, 'milhões': 1e6, milhao: 1e6, milhoes: 1e6, b: 1e9, bn: 1e9, billion: 1e9, mm2: 1e9 };
// Devolve todas as leituras plausíveis: "1.680" pode ser 1,68 ou 1680.
export function readNumber(text) {
  if (text == null) return [];
  let t = String(text).trim().toLowerCase().replace(/−/g, '-').replace(/[€$~%]/g, '').replace(/p\.?p\.?|euros?|eur\b|years?|anos?|months?|meses|weeks?|semanas?/g, '').trim();
  t = t.replace(/mil\s*(milhões|milhoes|m)(?![a-zà-ÿ])/, 'b');
  const m = t.match(/^(-|\+)?\s*(\d[\d.,\s]*)\s*([a-zà-ÿ]+)?/);
  if (!m) return [];
  const sign = m[1] === '-' ? -1 : 1, mult = SUF[m[3]] ?? 1; // uma unidade escrita à frente (cêntimos, units) não muda o valor
  const raw = m[2].replace(/\s/g, ''), out = new Set();
  const add = s => { const v = Number(s); if (s !== '' && isFinite(v)) out.add(sign * v * mult); };
  const c = (raw.match(/,/g) || []).length, d = (raw.match(/\./g) || []).length;
  if (!c && !d) add(raw);
  else if (c && d) { const dec = raw.lastIndexOf(',') > raw.lastIndexOf('.') ? ',' : '.'; const th = dec === ',' ? '.' : ','; add(raw.split(th).join('').replace(dec, '.')); }
  else { const s = c ? ',' : '.'; const parts = raw.split(s); if (parts.length > 2) add(parts.join('')); else { add(parts.join('.')); if (parts[1].length === 3 && parts[0] !== '0') add(parts.join('')); } }
  return [...out];
}
export function within(v, item) {
  const t = item.tol || {}, d = Math.abs(v - item.ans);
  const lim = Math.max(t.abs ?? 0, (t.rel ?? 0) * Math.abs(item.ans), 1e-9 * Math.max(1, Math.abs(item.ans)));
  return d <= lim * (1 + 1e-9) + 1e-9;
}
// Corrige uma resposta numérica e classifica o erro antes de o explicar.
export function check(item, text) {
  const vs = readNumber(text);
  if (!vs.length) return { ok: false, kind: 'vazio', msg: 'Não consegui ler um número. Escreve, por exemplo, 4.2M, 1,680 ou 15%.' };
  if (vs.some(v => within(v, item))) return { ok: true, kind: 'certo' };
  for (const t of item.traps || []) if (vs.some(v => Math.abs(v - t.v) <= 0.005 * Math.max(1e-6, Math.abs(t.v)))) return { ok: false, kind: t.kind || 'montagem', msg: t.msg };
  if (item.ans !== 0) for (const v of vs) {
    const q = v / item.ans, near = k => Math.abs(q / k - 1) < 0.03;
    if (Math.abs(q + 1) < 0.03) return { ok: false, kind: 'sinal', msg: 'O valor está certo, o sinal está trocado. Diz primeiro se sobe ou desce.' };
    if ([10, 100, 1e3, 1e6, .1, .01, 1e-3, 1e-6].some(near)) return { ok: false, kind: 'zeros', msg: 'A conta está certa, a escala não. Escreve K, M ou B em cada número e estima a ordem de grandeza antes.' };
    if ([12, 52, 1 / 12, 1 / 52].some(near)) return { ok: false, kind: 'periodo', msg: 'Misturaste períodos (mês, semana ou ano). Fixa o período na primeira linha.' };
  }
  const near = vs.some(v => Math.abs(v - item.ans) <= 0.1 * Math.abs(item.ans));
  return { ok: false, kind: near ? 'precisao' : 'conta', msg: near ? 'Estás perto, mas fora da tolerância. Vê onde arredondaste.' : 'Compara a tua montagem com a resolução, linha a linha.' };
}
export const KIND = { zeros: 'Zeros e escala', periodo: 'Períodos trocados', montagem: 'Montagem da conta', sinal: 'Sinal trocado', precisao: 'Arredondamento', conta: 'Conta errada', vazio: 'Sem resposta', dk: 'Não sabia' };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nota = x => (Math.round(x * 10) / 10).toString().replace('.', globalThis.document?.documentElement.lang === 'en' ? '.' : ',');
