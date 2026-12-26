// Estimativas de mercado. A conta é exata; a distância à referência só gera comentário.
import { RNG, round, num, big, lang } from './core.js';
import { DICT } from './sizing_pt.js';
export const tr = s => lang() === 'pt' && typeof s === 'string' ? DICT[s] ?? s : s;
// Eurostat, valores de 2025 e 2026 consultados em 25/12/2026; agregados da Grande Lisboa: população ÷ 2,4.
export const GEO = { PT: { n: 'Portugal', pop: 11.4e6, hh: 4.56e6, co: 1.47e6 }, ES: { n: 'Spain', pop: 49.6e6, hh: 19.7e6, co: 3.52e6 }, LX: { n: 'Greater Lisbon', pop: 2.42e6, hh: 1.01e6 }, EU: { n: 'the European Union', pop: 452e6, hh: 203e6, co: 34e6 } };
const pop = g => ['Population', g.pop, '×', 'people'], hh = g => ['Households', g.hh, '×', 'households'], p = (l, v, w) => [l, v / 100, '×', '%', w], x = (l, v, u, w) => [l, v, '×', u, w], y = (l, v, w) => [l, v, '÷', 'years', w];
const T = [
  ['disposable razor blades', 'consumo', g => [pop(g), p('Adult men', 40, 'half the population, minus children'), p('Wet shaving with blades', 55), x('Blades a year', 20, 'units', 'one every 2 to 3 weeks'), x('Price per blade', 1.5, '€')]],
  ['toothbrushes', 'consumo', g => [pop(g), p('Brush regularly', 92), x('Brushes a year', 2.5, 'units', 'dentists advise 4, most people change less'), x('Average price', 2.8, '€')]],
  ['cinema tickets', 'consumo', g => [pop(g), p('Go to the cinema at least once a year', 40), x('Visits a year', 3, 'visits'), x('Ticket price', 6.5, '€')]],
  ['haircuts', 'consumo', g => [pop(g), p('Pay for haircuts', 90), x('Visits a year', 6, 'visits', 'men about 9, women about 4'), x('Average price', 17, '€')]],
  ['sunscreen', 'consumo', g => [pop(g), p('Buy it', 55), x('Bottles a year', 1.2, 'units'), x('Price', 11, '€')]],
  ['gym memberships', 'consumo', g => [pop(g), p('Aged 15 to 69', 70), p('Members', 11), x('Months paid', 10.5, 'months'), x('Monthly fee', 32, '€')]],
  ['school backpacks', 'consumo', g => [pop(g), p('Aged 6 to 17', 11), y('Life of a backpack', 2), x('Price', 28, '€')]],
  ['driving lessons for new drivers', 'consumo', g => [pop(g), p('Turn 18 each year', 1), p('Take the licence', 70), x('Price of the full course', 750, '€')]],
  ['mattresses', 'substituicao', g => [hh(g), x('Mattresses per household', 1.9, 'units'), y('Life', 10), x('Price', 350, '€')]],
  ['washing machines', 'substituicao', g => [hh(g), p('Own one', 95), y('Life', 11), x('Price', 420, '€')]],
  ['televisions', 'substituicao', g => [hh(g), x('Sets per household', 1.6, 'units'), y('Life', 8), x('Price', 430, '€')]],
  ['smartphones', 'substituicao', g => [pop(g), p('Have one', 82), y('Life', 3.5), x('Price', 380, '€')]],
  ['car tyres', 'substituicao', g => [pop(g), x('Cars per person', .55, 'cars', 'about 550 per 1,000 people'), x('Tyres per car', 4, 'units'), y('Life of a tyre', 4), x('Price', 80, '€')]],
  ['bicycles', 'substituicao', g => [pop(g), p('Own one', 40), y('Life', 10), x('Price', 380, '€')]],
  ['umbrellas', 'substituicao', g => [pop(g), p('Own one', 65), y('Life', 3), x('Price', 10, '€')]],
  ['dog food', 'consumo', g => [hh(g), p('Have a dog', 35), x('Dogs per household', 1.3, 'dogs'), x('Spend per dog a year', 260, '€')]],
  ['fresh flowers', 'consumo', g => [hh(g), p('Buy flowers', 45), x('Purchases a year', 4, 'purchases'), x('Spend each time', 14, '€')]],
  ['accounting software for companies', 'b2b', g => [['Companies', g.co, '×', 'companies'], p('Big enough to need it', 45, 'many are individuals with no staff'), p('Pay for software themselves', 55, 'others leave it to an accountant'), x('Annual cost', 300, '€')]],
  ['workplace first-aid kits', 'b2b', g => [['Companies', g.co, '×', 'companies'], p('Have employees', 35), x('Kits per company', 1.5, 'units'), y('Replaced every', 3), x('Price', 35, '€')]]
];
const S = [
  ['the annual revenue of a busy café in central Lisbon', [x('Seats', 45, 'seats'), x('Customers per seat per day', 7, 'customers'), p('Average occupancy effect', 70), x('Spend per customer', 4.8, '€'), x('Days open', 320, 'days')]],
  ['the annual revenue of a padel club with 6 courts', [x('Courts', 6, 'courts'), x('Hours open a day', 14, 'hours'), p('Occupancy', 50, 'full in the evening, quiet in the morning'), x('Price per hour', 26, '€'), x('Days open', 350, 'days')]],
  ['the annual revenue of a neighbourhood barber shop', [x('Chairs', 3, 'chairs'), x('Haircuts per chair per day', 14, 'haircuts'), p('Occupancy', 65), x('Price', 13, '€'), x('Days open', 290, 'days')]],
  ['the annual revenue of an automatic car wash', [x('Hours open a day', 13, 'hours'), x('Cars per hour at full capacity', 10, 'cars'), p('Occupancy', 35), x('Price', 9, '€'), x('Days open', 340, 'days')]],
  ['the annual ticket revenue of one 12-metre city bus route', [x('Buses on the route', 8, 'buses'), x('Trips per bus per day', 14, 'trips'), x('Passengers per trip', 45, 'passengers'), x('Revenue per passenger', .75, '€', 'many use monthly passes'), x('Days', 340, 'days')]],
  ['the annual revenue of a 200-seat restaurant boat on the Douro', [x('Seats', 200, 'seats'), x('Trips a day', 2, 'trips'), p('Occupancy', 60), x('Spend per person', 48, '€'), x('Days operating', 230, 'days')]]
];
export const calcFactors = f => f.reduce((a, [, v, o]) => o === '÷' ? a / v : a * v, 1);
export function sizingItem(level = 1, seed) {
  const r = RNG(seed); let q, f, kind, g;
  if (r.chance(.25)) { const s = r.pick(S); q = (lang() === 'pt' ? 'Estime ' : 'Estimate ') + tr(s[0]) + '.'; f = s[1]; kind = 'capacidade'; }
  else { const t = r.pick(T); g = GEO[r.pick(t[1] === 'b2b' ? ['PT', 'ES', 'EU'] : level === 1 ? ['PT', 'PT', 'ES'] : ['PT', 'ES', 'LX', 'EU'])]; const vol = r.chance(.25) && !/gym|dog|software|lessons/.test(t[0]) && t[2](g).at(-1)[3] === '€'; f = t[2](g); if (vol) f = f.slice(0, -1); q = lang() === 'pt' ? 'Estime o mercado anual de ' + tr(t[0]) + ' ' + tr(g.n) + (vol ? ', em unidades.' : ', em valor.') : 'Estimate the annual market for ' + t[0] + ' in ' + g.n + (vol ? ', in units.' : ', in value.'); kind = t[1]; if (vol) f.vol = true; }
  const ref = calcFactors(f), fragile = r.pick(f.slice(1).filter(z => z[3] !== '€').concat([f.at(-1)])), pt = lang() === 'pt', out = f.map(z => z.map(tr));
  return { type: 'S1', name: 'Estimativa de mercado', q, kind, factors: out, ans: ref, unit: f.vol ? tr('units') : '€', level, seed, time: [480, 300, 240][level - 1], sanity: pt ? (g ? 'Cerca de ' + num(ref / g.pop, 2) + (f.vol ? ' unidades' : ' €') + ' por pessoa por ano.' : 'Cerca de ' + big(ref / 12) + ' € por mês.') : g ? 'About ' + num(ref / g.pop, 2) + (f.vol ? ' units' : ' €') + ' per person per year.' : 'About ' + big(ref / 12) + ' € per month.', fragile: tr(fragile[0]) };
}
export const REFS = [
  ['Population of Portugal', 11.4e6, 'people', '1 Jan 2026'], ['Population of Spain', 49.6e6, 'people', '1 Jan 2026'], ['Population of the EU', 452e6, 'people', '1 Jan 2026'], ['GDP of Portugal', 308.5e9, '€', '2025'], ['GDP of Spain', 1690e9, '€', '2025'], ['GDP per person in Portugal', 28560, '€', '2025'], ['Households in Portugal', 4.56e6, 'households', '2025'], ['Households in Spain', 19.7e6, 'households', '2025'], ['People per household in Portugal', 2.4, 'people', '2025'], ['Share of people aged 65 or more in Portugal', 23, '%', '2025'], ['Share of children aged 0 to 14 in Portugal', 12.6, '%', '2025'], ['Births a year in Portugal', 87764, 'births', '2025'], ['People in work aged 20 to 64 in Portugal', 5e6, 'people', '2025'], ['Cars per 1,000 people in Portugal', 555, 'cars', '2025'], ['Nights spent by tourists in Portugal', 89.4e6, 'nights', '2025'], ['Population of the Norte region', 3.78e6, 'people', '1 Jan 2025'], ['Population of Greater Lisbon', 2.42e6, 'people', '1 Jan 2025'], ['World population', 8.22e9, 'people', '2025'], ['Population of the United States', 342e6, 'people', '2025'], ['Population of Germany', 83.5e6, 'people', '2025'], ['Population of Brazil', 213e6, 'people', '2025'], ['Population of the United Kingdom', 69.5e6, 'people', '2025']
];
export function refItem(seed) { const r = RNG(seed), a = r.pick(REFS); return { type: 'R1', name: 'Números de referência', q: tr(a[0]) + ' (' + tr(a[3]) + ')?', ans: a[1], unit: tr(a[2]), tol: { rel: .1 }, time: 10, steps: [(lang() === 'pt' ? 'Referência: ' : 'Reference: ') + big(a[1], 2) + ' ' + tr(a[2]) + (lang() === 'pt' ? '. Fonte: ' : '. Source: ') + (/World|States|Brazil|Kingdom/.test(a[0]) || a[0].includes('Germany') ? tr('World Bank') : 'Eurostat')], seed, level: 1 }; }
