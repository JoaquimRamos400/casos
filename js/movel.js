// Versão de telemóvel: séries curtas, leitura e progresso. Usa os mesmos geradores do site, sem Claude e sem internet.
import { setLang, lang, esc, num, big, eur, check, RNG, newSeed, KIND } from './core.js';
import { S, open, put, uid, prefs, setPrefs } from './store.js';
import { $, btn, day, mmss, sessions, addError, passError, dueErrors, levels, typeName } from './ui.js';
import { MATH, mathItem } from './math.js';
import { EXHIBITS, exhibitItem, render } from './exhibits.js';
import { refItem } from './sizing.js';
import { CONCEPTS, GROUPS } from './concepts.js';
import { quizItem, brief, cl } from './conceitos.js';
import { TODAS, FAM, feeder, blank, itemHTML, mark, explain, input, rec } from './aptroom.js';
import { ring, pct, conceptPct, all, note, FAMS, MATHS } from './ready.js';
import { book, slow, ORD } from './livro.js';
import { passar } from './passar.js';
import { marca, onde, seguir } from './marca.js';
import { PARTES, nomes } from './partes.js';

const app = $('app'), tabs = $('tabs'), A = Object.keys(MATH).filter(k => k[0] === 'A'), GR = Object.keys(EXHIBITS), RS = RNG(newSeed());
const li = () => cl() === 'en' ? 1 : 0, T = (pt, en) => li() ? en : pt, L = a => esc(a[li()]), rw = h => '<div lang="' + T('pt-PT', 'en') + '">' + h + '</div>';
const fmt = (v, u) => u === '€' && lang() === 'pt' ? eur(v) : u === '€' ? (v < 0 ? '-€' : '€') + (Math.abs(v) >= 1e6 ? big(Math.abs(v), 2) : num(Math.abs(v), 2)) : u === 'people' || u === 'pessoas' ? big(v) + ' ' + u : num(v, 2) + (u === '%' ? '%' : ' ' + u);
// Na cascata, os nomes por baixo das barras alternam em duas linhas para caberem no telemóvel.
const draw1 = c => { let n = 0; return c.kind === 'waterfall' ? render(c).replace(/ y="290"/g, () => ' y="' + (n++ % 2 ? 313 : 290) + '"') : render(c); };
const steps = l => '<ol class="steps">' + l.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>';
const CK = t => ({ B1: 'lucro', B6: 'capac' })[t] || Object.keys(CONCEPTS).find(k => CONCEPTS[k].ex === t);
const mins = s => s.reduce((a, x) => a + (x.secs || 0), 0) / 60, today = () => sessions().filter(s => s.day === day());
let tab = 'treinar', page = null, run = null, scr = {};

// ---------- escolher perguntas ----------
// Falha mais ou nunca visto: mais peso. Nunca o mesmo tipo duas vezes seguidas.
function pick(n, pool, w) { const out = []; while (out.length < n) { const c = pool.length > 1 ? pool.filter(t => t !== out.at(-1)) : pool, tot = c.reduce((a, t) => a + w(t), 0); let x = RS.f() * tot; out.push(c.find(t => (x -= w(t)) <= 0) || c[0]); } return out; }
const byErr = () => { const V = levels(); return t => { const o = V[t]; return !o || o.n < 4 ? 1.6 : .4 + 2 * (1 - o.ok / o.n); }; };
const byPct = f => t => 1.1 - f(t) / 100;
const lv = t => levels()[t]?.lv || 1;
const nMath = (t, err) => ({ mode: 'num', cat: t, err, ...mathItem(t, lv(t), newSeed()) });
const nEx = (k, err) => ({ mode: 'num', cat: 'X_' + k, err, ...exhibitItem(k, lv('X_' + k), newSeed()) });
const nRef = () => ({ mode: 'num', cat: 'R1', ...refItem(newSeed()) });
const refs = n => { const o = []; for (let i = 0; o.length < n && i < 200; i++) { const x = nRef(); if (!o.some(y => y.q === x.q)) o.push(x); } return o; };
const nCon = (k, kind) => ({ mode: 'con', cat: 'c_' + k, ...quizItem(k, kind || RS.pick(['q', 'n', 'd']), RS) });
const cons = n => { const seen = {}; for (const s of sessions()) for (const a of s.q || []) if (a.f?.startsWith('c_')) seen[a.id] = (seen[a.id] || 0) + (a.ok ? 2 : 1); const l = RS.shuffle(ORD.flatMap(k => ['q', 'n', 'd'].map(x => [k, x]))).sort((a, b) => (seen[a.join('-')] || 0) - (seen[b.join('-')] || 0)), o = []; for (const p of l) if (o.length < n && !o.some(x => x[0] === p[0])) o.push(p); return o.map(p => nCon(...p)); };
const tests = (n, fam) => { const wk = 7 * 864e5, feed = feeder(new Set(sessions().filter(s => s.at > Date.now() - wk).flatMap(s => (s.q || []).map(q => q.id)).filter(Boolean))), o = [], fs = fam ? null : pick(n, FAMS, byPct(pct)); let i = 0; while (o.length < n) { const f = fam || fs[i++ % n]; o.push(...feed(f, Math.min(3, 1 + Math.floor(pct(f) / 34))).slice(0, Math.min(fam ? 9 : 2, n - o.length)).map(x => ({ mode: 'apt', cat: f, ...x }))); } return o; };
const errs = () => dueErrors().filter(e => MATH[e.type] || EXHIBITS[e.type.replace('X_', '')]);
const nErr = e => MATH[e.type] ? nMath(e.type, e.id) : nEx(e.type.replace('X_', ''), e.id);
const SERIES = {
  rapida: ['Série rápida', () => { const e = errs().slice(0, 2).map(nErr); return [...e, ...RS.shuffle([...pick(4 - e.length, [...A, ...MATHS], byErr()).map(t => nMath(t)), nEx(pick(1, GR, t => byErr()('X_' + t))[0]), ...cons(2), ...tests(1, pick(1, PARTES, byPct(pct))[0])])]; }],
  partes: ['Partes do caso', () => PARTES.flatMap(f => tests(1, f))],
  erros: ['Rever erros', () => errs().slice(0, 8).map(nErr)],
  cabeca: ['Contas de cabeça', () => pick(8, A, byErr()).map(t => nMath(t))],
  caso: ['Contas de caso', () => pick(6, MATHS, byErr()).map(t => nMath(t))],
  graficos: ['Ler gráficos', () => pick(4, GR, t => byErr()('X_' + t)).map(k => nEx(k))],
  conceitos: ['Conceitos', () => cons(8)],
  refs: ['Números de referência', () => refs(8)],
  testes: ['Testes de lógica', () => tests(8)]
};
const one = (id, k) => id === 'con' ? ['Conceitos', () => ['q', 'n', 'd'].map(x => nCon(k, x))] : id === 'fam' ? [TODAS()[k][0], () => tests(6, k)] : id === 'gra' ? [EXHIBITS[k].n, () => [1, 2, 3].map(() => nEx(k))] : [MATH[k].n, () => Array.from({ length: 6 }, () => nMath(k))];

// ---------- uma série ----------
function serie(def, redo, sprint) {
  setLang(prefs().lang);
  const id = uid(), at = Date.now(), items = sprint ? [nMath(RS.pick(A))] : def[1](), done = [];
  run = { title: def[0], items, done, i: 0, res: null, txt: '', t0: Date.now(), hid: 0, redo, sprint, end: sprint ? Date.now() + 12e4 : 0, over: false, st: blank(items[0]),
    get cur() { return items[run.i]; },
    // Grava a cada resposta: se fechares a meio, o que já fizeste conta.
    keep() { const M = done.filter(x => x.i.mode === 'num'), Q = done.filter(x => x.i.mode !== 'num'); put('sessions', id, { at, day: day(new Date(at)), kind: 'movel', title: def[0], secs: Math.round(done.reduce((a, x) => a + x.t, 0)), score: done.filter(x => x.ok).length, of: done.length, items: M.map(x => ({ t: x.i.cat, l: x.i.level || 1, ok: x.ok, s: Math.round(x.t), g: x.i.time, k: x.kind, ...(x.dk ? { dk: 1 } : {}) })), q: Q.map(x => x.i.mode === 'con' ? { f: x.i.cat, l: 1, ok: x.ok, s: Math.round(x.t * 10) / 10, g: x.i.time, c: .25, id: x.i.id, ...(x.dk ? { dk: 1 } : {}) } : rec({ i: x.i, res: { ...x.res, dk: x.dk }, t: x.t })) }); } };
  page = null; draw(); scrollTo(0, 0);
}
const secs = () => (Date.now() - run.t0) / 1e3;
function answer(res) {
  const c = run.cur, t = Math.min(secs(), 900); run.res = res; run.done.push({ i: c, ok: !!res.ok, dk: !!res.dk, kind: res.kind, t, res, txt: run.txt });
  if (c.mode === 'num' && c.cat !== 'R1') { if (c.err) passError(c.err, !!res.ok); else if (!res.ok) addError(c.cat, res.kind || 'conta', c.ask || c.q); }
  run.keep(); if (run.sprint) return next(); draw(); $('fb')?.scrollIntoView({ block: 'nearest' });
}
function next() { if (run.sprint && Date.now() < run.end) run.items.push(nMath(pick(1, A, byErr())[0])); run.i++; run.res = null; run.txt = ''; run.over = run.i >= run.items.length; run.t0 = Date.now(); if (!run.over) run.st = blank(run.cur); draw(); scrollTo(0, 0); }
const quit = () => { run = null; draw(); scrollTo(0, 0); };

// ---------- teclado de números ----------
// O teclado do iPhone não tem o sinal menos junto dos números nem as escalas, por isso há um próprio.
const keys = () => { const p = lang() === 'pt'; return ['7', '8', '9', 'del', '4', '5', '6', '-', '1', '2', '3', p ? ' mil' : 'K', p ? ',' : '.', '0', p ? ' mil M' : 'B', p ? ' M' : 'M']; };
const kname = k => k === 'del' ? '⌫' : k === '-' ? '−' : k.trim();
const pad = () => '<div class="pad2" role="group" aria-label="Teclado de números">' + keys().map(k => '<button type="button" data-a="key" data-d="' + k + '" class="' + (/\d/.test(k) ? '' : 'alt2') + '"' + (k === 'del' ? ' aria-label="Apagar"' : k === '-' ? ' aria-label="Menos"' : '') + '>' + kname(k) + '</button>').join('') + '</div>';
function key(k) {
  if (!run || run.res || run.over || run.cur.mode !== 'num') return; let t = run.txt; const suf = /[^\d.,-]+$/;
  if (k === 'del') t = suf.test(t) ? t.replace(suf, '') : t.slice(0, -1); else if (k === '-') t = t.startsWith('-') ? t.slice(1) : '-' + t;
  else if (/^\d$/.test(k)) { if (!suf.test(t) && t.length < 14) t += k; } else if (k === ',' || k === '.') { if (!suf.test(t) && !/[.,]/.test(t)) t += /\d$/.test(t) ? k : '0' + k; } else if (/\d/.test(t)) t = t.replace(suf, '') + k;
  run.txt = t; show();
}
function show() { const e = $('resp'); if (e) { e.textContent = run.txt.replace('-', '−') || ' '; $('ok').disabled = !/\d/.test(run.txt); $('dica')?.remove(); } }

// ---------- ecrãs ----------
const bar = () => '<div class="cima"><button type="button" class="quiet x" data-a="sair" aria-label="Sair da série">✕</button><div class="prog" role="img" aria-label="' + (run.sprint ? 'Contra o relógio' : 'Pergunta ' + (run.i + 1) + ' de ' + run.items.length) + '">' + (run.sprint ? '<b>Certas: ' + run.done.filter(x => x.ok).length + '</b>' : run.items.map((_, j) => '<i class="' + (run.done[j] ? run.done[j].ok ? 'c' : 'e' : j === run.i ? 'a' : '') + '"></i>').join('')) + '</div><span id="tempo" class="clock" role="timer"></span></div>';
function question() {
  const c = run.cur, r = run.res, B = bar();
  if (c.mode === 'num') {
    const head = '<p class="tipo">' + esc(typeName(c.cat)) + (c.err ? ', erro a rever' : '') + '</p>' + (c.ask ? '<figure class="ex" lang="' + lang() + '"><figcaption>' + esc(c.title) + '</figcaption>' + draw1(c) + '</figure>' : '') + '<p class="qq" lang="' + lang() + '">' + esc(c.ask || c.q) + '</p>';
    if (!r) return B + '<div class="corpo comteclado">' + head + '</div><div class="baixo"><div class="resp"><output id="resp" aria-live="off"> </output><span>' + esc(c.unit) + '</span></div>' + pad() + '<div class="fim"><button type="button" class="quiet" data-a="naosei">Não sei</button><button type="button" class="main" id="ok" data-a="ok" disabled>Confirmar</button></div></div>';
    const k = CK(c.cat);
    return B + '<div class="corpo">' + head + '<div id="fb" class="res ' + (r.ok ? 'ok' : 'no') + '" role="status"><h3>' + (r.ok ? 'Certo' : r.dk ? 'Fica a saber' : 'Errado') + ': ' + esc(fmt(c.ans, c.unit)) + '</h3>' + (r.ok || r.dk ? '' : '<p>Escreveste ' + esc(run.txt.replace('-', '−')) + '.</p><p class="mark">' + esc(r.msg) + '</p>') + '<div lang="' + lang() + '">' + steps(c.steps) + (c.insight ? '<p>' + esc(c.insight) + '</p>' : '') + '</div>' + (c.tip ? '<p><b>Atalho.</b> ' + esc(c.tip) + '</p>' : '') + (k ? brief(k) : '') + '</div></div>' + foot();
  }
  if (c.mode === 'con') return B + '<div class="corpo"><p class="tipo">Conceitos</p>' + rw('<p class="qq">' + L(c.q) + '</p><div class="opts col">' + c.opts.map((o, j) => '<button type="button" class="op ' + (!r ? '' : j === c.right ? 'good' : j === r.a ? 'bad' : '') + '" data-a="opt" data-d="' + j + '"' + (r ? ' disabled' : '') + '>' + L(o) + '</button>').join('') + '</div>') + (r ? '<div id="fb" class="res ' + (r.ok ? 'ok' : 'no') + '" role="status"><h3>' + (r.ok ? 'Certo' : r.dk ? 'Fica a saber' : 'Errado') + '</h3>' + rw('<p>' + L(c.why) + '</p>') + (c.kind === 'q' ? brief(c.k) : '') + '</div>' : '') + '</div>' + (r ? foot() : dk());
  return B + '<div class="corpo"><p class="tipo">' + esc(c.name) + '</p>' + itemHTML(c, run.st, r && (r.dk ? { ...r, ans: -1 } : r)) + (r ? '<div id="fb" class="res ' + (r.ok ? 'ok' : 'no') + '" role="status"><h3>' + (r.ok ? 'Certo' : r.dk ? 'Fica a saber' : c.kind === 'sjt' ? 'Quase' : 'Errado') + '</h3>' + explain(c, r) + '</div>' : c.kind === 'sjt' ? '<p class="dim">' + (run.st.best == null ? 'Toca primeiro na melhor reação.' : 'Agora toca na pior.') + '</p>' : '') + '</div>' + (r ? foot() : dk());
}
const dk = () => '<div class="baixo"><div class="fim um"><button type="button" class="quiet" data-a="naosei">Não sei</button></div></div>';
const foot = () => '<div class="baixo"><div class="fim um"><button type="button" class="main" data-a="seg">' + (run.i + 1 < run.items.length ? 'Seguinte' : 'Ver resultado') + '</button></div></div>';
function result() {
  const D = run.done, ok = D.filter(x => x.ok).length, best = run.sprint ? Math.max(0, ...sessions().filter(s => s.title === run.title).map(s => s.score)) : 0;
  return '<div class="corpo"><h1>' + ok + (ok === 1 ? ' certa em ' : ' certas em ') + D.length + '</h1><p class="lead">' + (run.sprint ? (ok >= best && ok ? 'É o teu melhor resultado em dois minutos.' : 'O teu melhor resultado é ' + best + '.') : mmss(D.reduce((a, x) => a + x.t, 0)) + ' de treino. ' + (D.some(x => !x.ok && x.i.mode === 'num' && x.i.cat !== 'R1') ? 'As contas que falhaste voltam daqui a dois dias, com números novos.' : '')) + '</p><div class="lista">' + D.map(x => '<details class="' + (x.ok ? 'ok' : 'no') + '"><summary><b>' + (x.ok ? 'Certa' : x.dk ? 'Não sabia' : 'Errada') + '</b> ' + esc(x.i.mode === 'num' ? typeName(x.i.cat) : x.i.mode === 'con' ? CONCEPTS[x.i.k].t[0] : x.i.name) + '<em>' + Math.round(x.t) + ' s</em></summary>' + (x.i.mode === 'num' ? '<p lang="' + lang() + '">' + esc(x.i.ask || x.i.q) + '</p><p><b>' + esc(fmt(x.i.ans, x.i.unit)) + '</b></p>' + steps(x.i.steps) : x.i.mode === 'con' ? rw('<p>' + L(x.i.q) + '</p><p><b>' + L(x.i.opts[x.i.right]) + '</b></p><p>' + L(x.i.why) + '</p>') : '<p>' + esc(x.i.why) + '</p>') + '</details>').join('') + '</div></div><div class="baixo"><div class="fim"><button type="button" data-a="fechar">Acabar</button><button type="button" class="main" data-a="outra">Outra série</button></div></div>';
}
const row = (a, d, t, s, p) => '<button type="button" class="linha" data-a="' + a + '" data-d="' + d + '"><span><b>' + t + '</b><small>' + s + '</small></span>' + (p == null ? '' : ring(p)) + '</button>';
const PC = { partes: () => all(PARTES.map(pct)), cabeca: () => all(A.map(pct)), caso: () => all(MATHS.map(pct)), graficos: () => all(GR.map(k => pct('X_' + k))), conceitos: () => all(ORD.map(conceptPct)), testes: () => all(FAMS.map(pct)), refs: () => pct('R1') };
function semana() { const S7 = sessions(), now = new Date(), l = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(now.getDate() - 6 + i); const m = mins(S7.filter(s => s.day === day(d))); return [['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()], m]; }); return '<div class="sem" role="img" aria-label="Minutos por dia nos últimos sete dias: ' + l.map(x => x[0] + ' ' + Math.round(x[1])).join(', ') + '">' + l.map(([n, m], i) => '<span class="' + (i === 6 ? 'hj' : '') + '"><i class="n' + (!m ? 0 : m < 5 ? 1 : m < 12 ? 2 : 3) + '">' + (m ? Math.max(1, Math.round(m)) : '') + '</i>' + n + '</span>').join('') + '</div>'; }
const solto = () => !(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
const instalar = () => solto() && !scr.fecha ? '<div class="note"><p><b>Instala antes de começares.</b> No Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal». Abre sempre por esse ícone: funciona sem internet, e o que fizeres aqui no Safari não passa para lá.</p><p>' + btn('jafiz', 'Usar assim mesmo', 'quiet') + '</p></div>' : '';
function treinar() {
  const m = Math.round(mins(today())), e = errs().length;
  return '<h1>' + (m ? m + ' min hoje' : 'Cinco minutos?') + '</h1>' + semana() + instalar() + '<button type="button" class="main grande" data-a="serie" data-d="rapida">Começar a série rápida<small>8 perguntas: contas, um gráfico, conceitos e uma parte do caso</small></button>'
    + '<div class="linhas">' + (e ? row('serie', 'erros', 'Rever erros', e + (e === 1 ? ' conta para repetir' : ' contas para repetir')) : '') + row('serie', 'partes', 'Partes do caso', 'Perguntar, planear, apanhar o erro, decidir', PC.partes()) + row('sprint', '', 'Dois minutos', 'Quantas contas de cabeça consegues acertar?') + row('serie', 'cabeca', 'Contas de cabeça', 'Percentagens, zeros, crescimento', PC.cabeca()) + row('serie', 'caso', 'Contas de caso', 'Margem, break-even, payback', PC.caso()) + row('serie', 'graficos', 'Ler gráficos', 'Uma conta e o que o gráfico esconde', PC.graficos()) + row('serie', 'conceitos', 'Conceitos', 'Oito perguntas de escolha', PC.conceitos()) + row('serie', 'refs', 'Números de referência', 'População, PIB, famílias', PC.refs()) + row('serie', 'testes', 'Testes de lógica', 'Matrizes, sequências, dedução', PC.testes()) + '</div>';
}
const lg = () => '<div class="lg" role="group" aria-label="Língua da explicação">' + ['pt', 'en'].map(l => '<button type="button" data-a="lingua" data-d="' + l + '" aria-pressed="' + (cl() === l) + '">' + l.toUpperCase() + '</button>').join('') + '</div>';
function estudar() {
  if (page?.k) { const k = page.k, c = CONCEPTS[k], i = ORD.indexOf(k), n = ORD[i + 1]; return '<div class="volta">' + btn('ler', '‹ Estudar', 'quiet') + lg() + '</div>' + rw('<h1>' + L(c.t) + '</h1><p class="lead">' + L(c.d) + '</p>' + slow(k, li()) + '<div class="paper"><b>' + L(c.f) + '</b></div><h2>' + T('Exemplo', 'Example') + '</h2><p>' + L(c.x) + '</p><details><summary>' + T('Tenta e depois vê a resolução', 'Try it, then see the solution') + '</summary>' + steps(c.s[li()]) + '</details><h2>' + T('Cuidado', 'Watch out') + '</h2><p>' + L(c.m) + '</p><p class="acts">' + btn('um', T('Três perguntas sobre isto', 'Three questions on this'), 'main', 'con/' + k) + (MATH[c.ex] ? btn('um', T('Seis contas deste tipo', 'Six sums of this type'), '', 'mat/' + c.ex) : '') + '</p>' + (n ? '<p>' + btn('ler', T('A seguir: ', 'Next: ') + L(CONCEPTS[n].t) + ' ›', 'quiet', 'k/' + n) + '</p>' : '')); }
  const B = book(li()), c = page?.c && B.find(x => x.id === page.c);
  if (c) { const i = B.indexOf(c), n = B[i + 1]; return '<div class="volta">' + btn('ler', '‹ Estudar', 'quiet') + lg() + '</div>' + rw('<div class="bk" data-cap="' + c.id + '"><h1>' + c.t + '</h1>' + c.h + (c.a ? c.a.map(a => a.h).join('') : '') + '</div>' + (n ? '<p>' + btn('ler', T('A seguir: ', 'Next: ') + n.t + ' ›', '', 'c/' + n.id) + '</p>' : '')); }
  return '<div class="volta"><h1>Estudar</h1>' + lg() + '</div>' + (onde(0) ? '<button type="button" class="main grande" data-a="cont">Continuar a ler<small>' + esc(onde(li())) + '</small></button>' : '') + rw(Object.keys(GROUPS).map(g => '<h2>' + L(GROUPS[g]) + '</h2><div class="linhas">' + ORD.filter(k => CONCEPTS[k].g === g).map(k => row('ler', 'k/' + k, L(CONCEPTS[k].t), L(CONCEPTS[k].d), conceptPct(k))).join('') + '</div>').join('') + '<h2>' + T('Livro de estudo', 'Study book') + '</h2><div class="linhas">' + B.map((c, i) => row('ler', 'c/' + c.id, (i ? i + '. ' : '') + c.t, '')).join('') + '</div>');
}
const LIGA = passar('tel');
function progresso() {
  if (page?.liga) return '<div class="volta">' + btn('tab', '‹ Progresso', 'quiet', 'progresso') + '</div><h1>' + LIGA.title + '</h1>' + LIGA.html();
  const l = [...[...A, ...MATHS].map(k => [k, MATH[k].n, pct(k), 'mat/' + k]), ...GR.map(k => ['X_' + k, EXHIBITS[k].n, pct('X_' + k), 'gra/' + k]), ...PARTES.map(k => [k, nomes()[k][0], pct(k), 'fam/' + k]), ...FAMS.map(k => [k, FAM()[k][0], pct(k), 'fam/' + k])].sort((a, b) => a[2] - b[2]), tot = sessions(), n = tot.reduce((a, s) => a + (s.items?.length || 0) + (s.q?.length || 0), 0);
  const sec = (t, f) => '<h2>' + t + '</h2><div class="linhas">' + l.filter(f).map(x => row('um', x[3], esc(x[1]), note(x[0]), x[2])).join('') + '</div>';
  return '<h1>Progresso</h1>' + semana() + '<p>' + (n ? n + (n === 1 ? ' pergunta em ' : ' perguntas em ') + Math.max(1, Math.round(mins(tot))) + ' min de treino.' : 'Ainda não respondeste a nada.') + ' Para somar o telemóvel e o computador, passa o treino de um para o outro.</p><p class="acts">' + btn('liga', LIGA.title, 'main') + '</p><p>Em cada grupo, o mais fraco vem primeiro. Toca para o treinar.</p>' + sec('Contas', x => x[3][0] === 'm') + sec('Gráficos', x => x[3][0] === 'g') + sec('Partes do caso', x => x[0].startsWith('p_')) + sec('Testes de lógica', x => x[3][0] === 'f' && !x[0].startsWith('p_')) + '<h2>Língua das perguntas</h2><p>As correções ficam sempre em português.</p><p class="acts">' + [['mix', 'Inglês'], ['pt', 'Português']].map(([m, t]) => '<button type="button" data-a="modo" data-d="' + m + '" aria-pressed="' + ((prefs().mode === 'pt') === (m === 'pt')) + '">' + t + '</button>').join('') + '</p>';
}
const VIEW = { treinar, estudar, progresso };
function draw() {
  setLang(prefs().lang); document.body.classList.toggle('emserie', !!run);
  app.innerHTML = run ? run.over ? result() : question() : '<div class="pagina">' + (S.error ? '<p class="note">' + esc(S.error) + '</p>' : '') + VIEW[tab]() + '</div>';
  tabs.innerHTML = run ? '' : Object.keys(VIEW).map(t => '<button type="button" data-a="tab" data-d="' + t + '"' + (t === tab ? ' aria-current="page"' : '') + '>' + t[0].toUpperCase() + t.slice(1) + '</button>').join('');
  if (run && !run.over) { if (run.txt && !run.res) show(); tick(); }
}
function tick() {
  const e = $('tempo'); if (!e || !run || run.over) return;
  if (run.sprint) { const r = Math.max(0, (run.end - Date.now()) / 1e3); e.textContent = mmss(r); if (!r) { run.over = true; draw(); } return; }
  if (run.res) return; const g = run.cur.time, s = secs(); e.textContent = mmss(s); e.classList.toggle('late', s > g);
}
setInterval(tick, 500);
// Com o ecrã apagado ou noutra aplicação, o relógio pára.
document.addEventListener('visibilitychange', () => { if (!run) return; if (document.hidden) run.hid = Date.now(); else if (run.hid) { const d = Date.now() - run.hid; run.t0 += d; if (run.end) run.end += d; run.hid = 0; tick(); } });

const ACT = {
  tab(d) { tab = d; page = null; draw(); scrollTo(0, 0); }, serie(d) { serie(SERIES[d], () => ACT.serie(d === 'erros' && !errs().length ? 'rapida' : d)); }, sprint() { serie(['Dois minutos'], ACT.sprint, true); },
  um(d) { const [a, k] = d.split('/'); serie(one(a, k), () => ACT.um(d)); }, ler(d) { const [a, k] = (d || '').split('/'); page = a ? { [a]: k } : null; tab = 'estudar'; draw(); scrollTo(0, 0); seguir(); }, cont() { page = { c: marca().c }; tab = 'estudar'; draw(); scrollTo(0, 0); seguir(true); },
  key, ok() { if (run.res || !/\d/.test(run.txt)) return; const r = check(run.cur, run.txt); if (r.kind !== 'vazio') answer(r); }, naosei() { if (!run.res) answer({ ok: false, dk: true, kind: 'dk', msg: '', ans: -1 }); }, opt(d) { if (!run.res) answer({ ok: +d === run.cur.right, a: +d }); },
  seg: next, sair() { if (run.done.length) { run.over = true; draw(); scrollTo(0, 0); } else quit(); }, fechar: quit, liga() { page = { liga: 1 }; draw(); scrollTo(0, 0); LIGA.shown(); }, ...LIGA.act, outra() { run.redo(); },
  lingua(d) { const y = scrollY; setPrefs({ concept: d }); draw(); scrollTo(0, y); seguir(); }, modo(d) { setPrefs({ mode: d }); draw(); }, jafiz() { scr.fecha = 1; draw(); }
};
const APT = input(() => ({ i: run?.cur?.mode === 'apt' && !run.over ? run.cur : null, st: run?.st, res: run?.res }), r => answer(r), () => { const y = scrollY; draw(); scrollTo(0, y); });
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, d = b.dataset.d; if (ACT[a]) ACT[a](d); else if (APT[a] && run) APT[a](b, d); });
document.addEventListener('keydown', e => { if (!run || run.over) return; if (e.key === 'Enter' && !e.target.closest('button')) return run.res ? next() : run.cur.mode === 'num' ? ACT.ok() : 0; if (e.key === 'Backspace') return key('del'); if (/^[\d.,-]$/.test(e.key)) key(e.key); });
// Toques seguidos no teclado não fazem zoom no iPhone.
document.addEventListener('touchstart', () => { }, { passive: true });
if (location.hostname !== 'localhost' || location.search.includes('sw')) navigator.serviceWorker?.register('sw.js').catch(() => { });
navigator.storage?.persist?.().catch(() => { });
if (location.search.includes('teste')) globalThis.__run = () => run;   // só para testar.mjs
await open(); draw();
