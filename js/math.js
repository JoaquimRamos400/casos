// Cálculo mental (A) e contas de caso (B). A resposta sai sempre dos números mostrados.
import { RNG, draw, num, big, eur, pct, round, lang } from './core.js';
import { MATH_PT } from './math_pt.js';
const EX = { }, P2 = { rel: .02 };
const it = (q, ans, unit, tol, steps, extra = {}) => ({ q, ans, unit, tol, steps, ...extra });

EX.A1 = { n: 'Multiplicar com zeros', g: 'A', t: [15, 10, 15], tip: 'Separa os zeros e arredonda um dos fatores: 48 × 25 = 50 × 25 − 50.', f(r, L) {
  const a = L === 1 ? r.int(2, 9) : r.int(12, 95), b = L === 3 ? r.int(12, 95) : r.int(3, 9), k = r.pick([['K', 1e3], ['M', 1e6]]), w = r.pick(['customers', 'orders', 'units', 'subscribers']);
  return it(a + k[0] + ' ' + w + ' × €' + b + ' each. Total revenue?', a * b * k[1], '€', L === 3 ? P2 : {}, [a + ' × ' + b + ' = ' + num(a * b), 'Put the ' + k[0] + ' back: ' + eur(a * b * k[1])]); } };
EX.A2 = { n: 'Dividir', g: 'A', t: [20, 15, 25], tip: 'Corta os zeros iguais dos dois lados e fatoriza o divisor.', f(r, L) {
  const n = L === 1 ? r.int(2, 9) : L === 2 ? r.int(12, 25) : r.int(12, 96), q = r.int(L === 1 ? 2 : 11, 95), z = r.pick([10, 100, 1000]), w = r.pick(['stores', 'branches', 'depots', 'clinics']), N = n * 10;
  return it(eur(n * q * z * 10) + ' of cost across ' + N + ' ' + w + '. Cost of each one?', q * z, '€', L === 3 ? P2 : {}, [num(n * q * z * 10) + ' ÷ ' + N + ' = ' + num(n * q * z) + ' ÷ ' + n, '= ' + eur(q * z)]); } };
EX.A3 = { n: 'Percentagem de um valor', g: 'A', t: [12, 8, 15], tip: 'Soma blocos de 10%, 5% e 1%. Ou troca: 16% de 25 é 25% de 16.', f(r, L) {
  const p = L === 1 ? r.pick([10, 25, 50, 20]) : L === 2 ? r.int(5, 95, 5) : r.int(2, 98), b = r.int(4, 95) * r.pick([10, 100]), u = r.pick([['K', 1e3], ['M', 1e6]]);
  return it(p + '% of €' + num(b) + u[0] + '?', p * b / 100 * u[1], '€', L === 3 ? P2 : {}, ['1% = €' + num(b / 100) + u[0], '× ' + p + ' = ' + eur(p * b / 100 * u[1])]); } };
EX.A4 = { n: 'Variação em % e em pontos', g: 'A', t: [20, 10, 10], tip: 'Diferença a dividir pela base antiga. Entre percentagens, diz pontos percentuais ou percentagem.', f(r, L) {
  if (r.chance(.35)) { const a = r.int(8, 40), b = a + r.int(2, 15), pp = r.chance(.5);
    return pp ? it('Margin goes from ' + a + '% to ' + b + '%. By how many percentage points?', b - a, 'p.p.', {}, [b + ' − ' + a + ' = ' + (b - a) + ' p.p.'], { traps: [{ v: (b - a) / a * 100, kind: 'montagem', msg: 'Isso é a variação relativa em %. A pergunta pede pontos percentuais.' }] })
      : it('Share goes from ' + a + '% to ' + b + '%. What is the relative growth of the share?', (b - a) / a * 100, '%', { abs: .5 }, ['(' + b + ' − ' + a + ') ÷ ' + a + ' = ' + pct((b - a) / a * 100)], { traps: [{ v: b - a, msg: 'Isso são pontos percentuais. A variação relativa divide pela quota inicial.' }] }); }
  const a = L === 1 ? r.int(2, 20) * 10 : r.int(20, 240, 4), d = r.int(1, L === 1 ? 5 : 10) * 5 * r.pick([1, -1]), b = round(a * (1 + d / 100)), x = (b - a) / a * 100;
  return b === a ? null : it('Sales go from €' + a + 'M to €' + b + 'M. Change in %?', x, '%', { abs: .5 }, ['Difference: ' + (b - a), '÷ old base ' + a + ' = ' + pct(x)], { traps: [{ v: (b - a) / b * 100, msg: 'Dividiste pelo valor novo. A base é o ponto de partida.' }] }); } };
EX.A5 = { n: 'Variações sucessivas', g: 'A', t: [40, 25, 30], tip: 'a + b + ab. As percentagens sucessivas multiplicam-se.', f(r, L) {
  const n = L === 3 ? 3 : 2, v = Array.from({ length: n }, () => r.int(1, 6) * 5 * r.pick([1, -1])), t = (v.reduce((p, x) => p * (1 + x / 100), 1) - 1) * 100;
  if (Math.abs(t) < 1) return null;
  return it('Changes in sequence: ' + v.map(x => (x > 0 ? '+' : '') + x + '%').join(', then ') + '. Total change in %?', t, '%', { abs: .5 }, [v.map(x => num(1 + x / 100)).join(' × ') + ' = ' + num(1 + t / 100, 4), 'Total: ' + pct(t)], { traps: [{ v: v.reduce((a, b) => a + b, 0), msg: 'Somaste as percentagens. Elas multiplicam-se: ' + v.map(x => num(1 + x / 100)).join(' × ') + '.' }] }); } };
EX.A6 = { n: 'CAGR e duplicação', g: 'A', t: [90, 45, 45], tip: 'Divide a variação total pelos anos, desce um pouco e testa. Para duplicar: 72 ÷ taxa.', f(r, L) {
  if (r.chance(.25)) { const g = r.int(4, 18), y = Math.log(2) / Math.log(1 + g / 100); return it('At ' + g + '% growth per year, how many years to double?', y, 'years', { abs: .5 }, ['Rule of 72: 72 ÷ ' + g + ' = ' + num(72 / g, 1), 'Exact: ' + num(y, 1)]); }
  const g = r.int(3, 20), n = r.int(2, L === 1 ? 3 : 6), a = r.int(4, 40) * 5, b = round(a * (1 + g / 100) ** n), x = ((b / a) ** (1 / n) - 1) * 100;
  return it('From €' + a + 'M to €' + b + 'M in ' + n + ' years. CAGR in %?', x, '%', { abs: L === 3 ? .5 : 1 }, ['Total growth: ' + pct((b / a - 1) * 100), 'Simple average: ' + pct((b / a - 1) * 100 / n) + ' per year, so the compound rate is lower', 'Exact: ' + pct(x)]); } };
EX.A7 = { n: 'Conversões e escala', g: 'A', t: [20, 10, 15], tip: 'Escreve a unidade ao lado de cada fator.', f(r, L) {
  const k = r.int(0, 3);
  if (k === 0) { const m = r.int(12, 95) * 10; return it('€' + m + 'K per month. Per year?', m * 12e3, '€', {}, [m + 'K × 12 = ' + eur(m * 12e3)]); }
  if (k === 1) { const h = r.int(6, 10), c = r.int(5, 15), n = r.int(12, 90), T = n * h * c; return it(num(T) + ' calls per day. Each agent handles ' + c + ' per hour for ' + h + ' hours. Agents needed?', n, 'agents', {}, [c + ' × ' + h + ' = ' + c * h + ' per agent per day', num(T) + ' ÷ ' + c * h + ' = ' + n], { traps: [{ v: T / c, msg: 'Faltou multiplicar pelas horas do turno.' }] }); }
  if (k === 2) { const t = r.int(2, 60), p = r.int(2, 40) * 10; return it(t + 'K tonnes at €' + p + ' per tonne. Revenue?', t * p * 1e3, '€', {}, [t + ' × ' + p + ' = ' + num(t * p) + ' thousand', eur(t * p * 1e3)]); }
  const g = r.int(2, 9) * 50, u = r.int(2, 80); return it(u + 'M packs of ' + g + ' g. How many tonnes?', u * g, 'tonnes', {}, [u + 'M × ' + g + ' g = ' + num(u * g) + 'M g', '1 tonne = 1M g, so ' + num(u * g) + ' tonnes']); } };

EX.B1 = { n: 'Lucro e margem', g: 'B', t: [90, 60, 75], tip: 'Começa pela margem unitária e multiplica pelo volume.', f(r, L) {
  const p = r.int(4, 60) * (L === 1 ? 5 : 2), v = round(p * r.int(30, 75) / 100), q = r.int(2, 40) * 50, cm = (p - v) * q, F = round(cm * r.int(30, 80) / 100 / 50) * 50, x = cm - F;
  if (v >= p || x <= 0 || x > .6 * p * q) return null;
  if (L > 1 && r.chance(.4)) return it('Price €' + p + ', variable cost €' + v + ', volume ' + num(q) + 'K, fixed costs €' + num(F) + 'K. Operating margin in %?', x / (p * q) * 100, '%', { abs: .5 }, ['Contribution: ' + (p - v) + ' × ' + num(q) + 'K = €' + num(cm) + 'K', 'Profit: €' + num(x) + 'K', '÷ revenue €' + num(p * q) + 'K = ' + pct(x / (p * q) * 100)]);
  return it('Price €' + p + ', variable cost €' + v + ', volume ' + num(q) + 'K units, fixed costs €' + num(F) + 'K. Profit?', x * 1e3, '€', P2, ['Unit margin: ' + p + ' − ' + v + ' = €' + (p - v), '× ' + num(q) + 'K = €' + num(cm) + 'K', '− fixed €' + num(F) + 'K = ' + eur(x * 1e3)], { traps: [{ v: cm * 1e3, msg: 'Isso é a margem de contribuição. Falta tirar os custos fixos.' }, { v: p * q * 1e3, msg: 'Isso é a receita. Faltam os custos.' }] }); } };
EX.B2 = { n: 'Break-even e quota necessária', g: 'B', t: [90, 45, 60], tip: 'Margem unitária primeiro. Depois pergunta que quota é essa e se é alcançável.', f(r, L) {
  const m = r.int(2, 30), v = r.int(3, 40), Q = r.int(4, 90) * 5, F = m * Q, share = L > 1 && r.chance(.6);
  if (share) { const s = r.int(2, 25), M = round(Q / s * 100); if (M % 10) return null; const x = Q / M * 100; return it('Fixed costs €' + num(F) + 'K a year, price €' + (m + v) + ', variable cost €' + v + '. The market is ' + num(M) + 'K units a year. What share breaks even, in %?', x, '%', { abs: .3 }, ['Unit margin €' + m, 'Units: ' + num(F) + 'K ÷ ' + m + ' = ' + num(Q) + 'K', 'Share: ' + num(Q) + ' ÷ ' + num(M) + ' = ' + pct(x)], { traps: [{ v: F / (m + v) / M * 100, msg: 'Dividiste pelo preço. O break-even usa a margem unitária (preço menos custo variável).' }] }); }
  return it('Fixed costs €' + num(F) + 'K, price €' + (m + v) + ', variable cost €' + v + '. Break-even volume in units?', Q * 1e3, 'units', {}, ['Unit margin: €' + m, num(F) + 'K ÷ ' + m + ' = ' + num(Q) + 'K units'], { traps: [{ v: F * 1e3 / (m + v), msg: 'Dividiste pelo preço em vez da margem unitária.' }] }); } };
EX.B3 = { n: 'Média ponderada', g: 'B', t: [60, 40, 60], tip: 'Parte do valor mais baixo e soma peso × diferença.', f(r, L) {
  const n = L + 1, w = []; let left = 100; for (let i = 0; i < n - 1; i++) { const x = r.int(1, Math.max(1, Math.floor((left - 5 * (n - 1 - i)) / 5))) * 5; w.push(x); left -= x; } w.push(left);
  const m = w.map(() => r.int(2, 45)), x = w.reduce((a, b, i) => a + b * m[i], 0) / 100, s = m.reduce((a, b) => a + b, 0) / n;
  if (left <= 0 || new Set(m).size < n || Math.abs(x - s) < 1) return null;
  return it('Margin by segment: ' + w.map((q, i) => q + '% of sales at ' + m[i] + '%').join('; ') + '. Overall margin in %?', x, '%', { abs: .5 }, [w.map((q, i) => num(q / 100) + ' × ' + m[i]).join(' + '), '= ' + pct(x, 2)], { traps: [{ v: s, msg: 'Fizeste a média simples. Cada segmento conta pelo seu peso nas vendas.' }] }); } };
EX.B4 = { n: 'Payback e ROI', g: 'B', t: [60, 40, 60], tip: 'Usa a poupança líquida. 25% ao ano são 4 anos.', f(r, L) {
  const y = r.pick([1.5, 2, 2.5, 3, 4, 5, 6, 8]), s = r.int(4, 60), c = L === 1 ? 0 : r.int(1, 15), I = y * s;
  return it('Investment €' + num(I) + 'M. Annual savings €' + (s + c) + 'M' + (c ? ', annual running cost €' + c + 'M' : '') + '. Payback in years?', y, 'years', { abs: .1 }, [c ? 'Net saving: ' + (s + c) + ' − ' + c + ' = €' + s + 'M' : 'Saving: €' + s + 'M', num(I) + ' ÷ ' + s + ' = ' + num(y) + ' years'], { traps: c ? [{ v: I / (s + c), msg: 'Usaste a poupança bruta. Tira o custo anual de operação.' }] : [{ v: s / I, msg: 'Inverteste o rácio: investimento a dividir pela poupança.' }] }); } };
EX.B5 = { n: 'NPV com perpetuidade', g: 'B', t: [90, 60, 90], tip: '÷10% é ×10, ÷8% é ×12,5, ÷5% é ×20.', f(r, L) {
  const g = L === 3 ? r.int(1, 4) : 0, k = L === 3 ? r.pick([5, 8, 10]) : r.pick([5, 8, 10, 12.5, 20]), R = k + g, cf = r.int(2, 60), V = cf / k * 100, I = round(V * r.int(60, 130) / 100);
  if (Math.abs(V - I) < 5) return null;
  return it('Cash flow of €' + cf + 'M a year forever' + (g ? ', growing ' + g + '%' : '') + ', discount rate ' + R + '%. Investment €' + I + 'M. NPV?', (V - I) * 1e6, '€', { rel: .02, abs: .2e6 }, ['Value: ' + cf + ' ÷ ' + num(k) + '% = €' + num(V) + 'M', '− ' + I + ' = ' + eur((V - I) * 1e6)], { traps: [{ v: V * 1e6, msg: 'Isso é o valor bruto. Falta subtrair o investimento.' }] }); } };
EX.B6 = { n: 'Capacidade e utilização', g: 'B', t: [90, 60, 90], tip: 'Em série, manda o passo mais lento.', f(r, L) {
  if (L === 3) { const c = [r.int(20, 90, 5), r.int(20, 90, 5), r.int(20, 90, 5)], h = r.int(8, 20, 2), u = r.int(60, 95, 5), m = Math.min(...c); if (new Set(c).size < 3) return null; return it('Three steps in series: ' + c.join(', ') + ' units per hour. ' + h + ' hours a day at ' + u + '% utilisation. Daily output?', m * h * u / 100, 'units', P2, ['Bottleneck: ' + m + ' per hour', m + ' × ' + h + ' × ' + u + '% = ' + num(m * h * u / 100)], { traps: [{ v: c.reduce((a, b) => a + b, 0) * h * u / 100, msg: 'Somaste capacidades em série. O passo mais lento limita todos.' }] }); }
  const n = r.int(3, 20), q = r.int(4, 30), h = r.int(8, 16, 2), u = L === 1 ? r.pick([50, 100]) : r.int(50, 95, 5), x = n * q * h * u / 100;
  return it(n + ' machines, ' + q + ' units per hour each, ' + h + ' hours a day, ' + u + '% utilisation. Daily output?', x, 'units', P2, [n + ' × ' + q + ' × ' + h + ' = ' + num(n * q * h), '× ' + u + '% = ' + num(x)], { traps: u < 100 ? [{ v: n * q * h, msg: 'Assumiste 100% de utilização.' }] : [] }); } };
EX.B7 = { n: 'Preço, volume e elasticidade', g: 'B', t: [90, 60, 90], tip: 'Perda de volume tolerada = subida de preço ÷ (margem + subida).', f(r, L) {
  const dp = r.int(2, 12), e = -r.int(3, 30) / 10, dq = e * dp; if (dq < -40) return null;
  if (L === 1) return it('Price +' + dp + '%, elasticity ' + e + '. Volume change in %?', dq, '%', { abs: .3 }, [e + ' × ' + dp + '% = ' + pct(dq)]);
  if (L === 2 || r.chance(.4)) { const x = ((1 + dp / 100) * (1 + dq / 100) - 1) * 100; return it('Price +' + dp + '%, volume ' + num(dq, 1) + '%. Revenue change in %?', x, '%', { abs: .3 }, [num(1 + dp / 100) + ' × ' + num(1 + dq / 100, 3) + ' = ' + num(1 + x / 100, 4), pct(x, 2)]); }
  const m = r.int(20, 60, 5), x = dp / (m + dp) * 100; return it('Contribution margin ' + m + '% of price. You raise price ' + dp + '%. What volume loss leaves profit unchanged, in %?', x, '%', { abs: .5 }, [dp + ' ÷ (' + m + ' + ' + dp + ') = ' + pct(x)], { traps: [{ v: dp / m * 100, msg: 'O denominador é a nova margem: margem antiga mais a subida de preço.' }] }); } };
EX.B8 = { n: 'Ponto de indiferença', g: 'B', t: [120, 75, 90], tip: 'Diferença de fixos a dividir pela diferença de variáveis.', f(r, L) {
  const dv = r.int(2, 12), Q = r.int(4, 80) * 5, v2 = r.int(3, 30), f1 = r.int(1, 20) * 50, f2 = f1 + dv * Q;
  return it('Option A: fixed €' + num(f1) + 'K, variable €' + (v2 + dv) + ' per unit. Option B: fixed €' + num(f2) + 'K, variable €' + v2 + '. At what volume are they equal?', Q * 1e3, 'units', {}, ['Fixed difference: €' + num(dv * Q) + 'K', 'Variable difference: €' + dv, num(dv * Q) + 'K ÷ ' + dv + ' = ' + num(Q) + 'K units. Above that, B is cheaper']); } };
EX.B9 = { n: 'Efeito preço, volume e mix', g: 'B', t: [240, 150, 180], tip: 'Os três efeitos têm de somar a variação total.', f(r) {
  const P0 = [r.int(2, 6) * 5, r.int(8, 16) * 5], Q0 = [r.int(5, 12) * 10, r.int(1, 5) * 10], P1 = P0.map(p => p + r.int(0, 4)), Q1 = [Q0[0] + r.int(-2, 1) * 10, Q0[1] + r.int(1, 5) * 10];
  const s = (p, q) => p[0] * q[0] + p[1] * q[1], T0 = Q0[0] + Q0[1], T1 = Q1[0] + Q1[1], avg = s(P0, Q0) / T0, pr = s(P1, Q1) - s(P0, Q1), vo = (T1 - T0) * avg, mx = s(P0, Q1) - T1 * avg;
  if (avg % 1 || T1 === T0 || pr === 0 || mx < 20) return null;
  return it('Year 1: product X ' + Q0[0] + ' units at €' + P0[0] + ', product Y ' + Q0[1] + ' at €' + P0[1] + '. Year 2: X ' + Q1[0] + ' at €' + P1[0] + ', Y ' + Q1[1] + ' at €' + P1[1] + '. Mix effect in €? (volume effect at the year 1 average price, price effect at year 2 volumes)', mx, '€', P2, ['Total change: ' + num(s(P1, Q1) - s(P0, Q0)), 'Price: ' + num(pr), 'Volume: (' + T1 + ' − ' + T0 + ') × ' + num(avg) + ' = ' + num(vo), 'Mix: ' + num(mx) + '. The three add up to the total']); } };
EX.B10 = { n: 'Rampa por fases', g: 'B', t: [120, 75, 90], tip: 'Faz o subtotal de cada fase e arredonda para cima no fim.', f(r) {
  const a = r.int(2, 9), m1 = r.int(2, 6), b = a + r.int(3, 12), T = a * m1 + b * r.int(4, 14) + r.int(1, b - 1), x = Math.ceil(m1 + (T - a * m1) / b);
  return it('Target: ' + T + 'K installations. First ' + m1 + ' months at ' + a + 'K a month, then ' + b + 'K a month. In which month is the target reached?', x, 'month', {}, ['Phase 1: ' + a * m1 + 'K', 'Left: ' + (T - a * m1) + 'K ÷ ' + b + 'K = ' + num((T - a * m1) / b) + ' months', 'Round up: month ' + x], { traps: [{ v: x - 1, msg: 'Arredondaste para baixo. O objetivo só é atingido no mês seguinte.' }] }); } };

export const MATH = EX;
export function mathItem(type, level = 1, seed) {
  const r = RNG(seed), e = (lang() === 'pt' ? MATH_PT : EX)[type], o = draw(r, r => e.f(r, level));
  return { ...o, type, level, seed, time: e.t[level - 1], tip: e.tip, name: e.n };
}
