// Peças de ecrã partilhadas: relógio, ditado, voz, notas e registo de erros.
import { esc, num, nota, KIND, lang } from './core.js';
import { S, put, list, uid, prefs } from './store.js';
import { RUB, FITRUB } from './rubrics.js';
import { MATH } from './math.js';
import { EXHIBITS } from './exhibits.js';
export const $ = i => document.getElementById(i);
export const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const btn = (a, t, c = '', d = '') => `<button type="button" class="${c}" data-a="${a}"${d !== '' ? ` data-d="${esc(d)}"` : ''}>${t}</button>`;
// Relógio: conta para cima e muda de cor quando passa o alvo.
const T = { t0: 0, goal: 0 };
export const clock = goal => { T.t0 = Date.now(); T.goal = goal || 0; tick(); };
export const secs = () => (Date.now() - T.t0) / 1000;
function tick() { const e = $('clock'); if (!e) return; const s = secs(); e.textContent = mmss(s) + (T.goal ? ' de ' + mmss(T.goal) : ''); e.classList.toggle('late', T.goal > 0 && s > T.goal); }
setInterval(tick, 500);
export const clockHTML = '<span id="clock" class="clock" role="timer"></span>';
// Ditado e voz.
let dict = null, tts = null, target = null, base = '';
export const voiceHook = {};   // dict(state, reason), tts(state, reason), heard()
export const hasVoice = () => ({ dict: !!dict, tts: !!tts });
export async function openVoice() {
  try { dict = window.claude?.use ? await window.claude.use('dictation') : null; } catch { dict = null; }
  try { tts = window.claude?.use ? await window.claude.use('tts') : null; } catch { tts = null; }
  if (dict) { document.body.classList.add('mic');
    dict.onPartial(({ text }) => { if (text) voiceHook.heard?.(); if (target) target.value = (base + ' ' + text).trim(); });
    dict.onFinal(({ text }) => { voiceHook.heard?.(); if (target) { base = (base + ' ' + text).trim(); target.value = base; } });
    dict.onState(({ state, reason }) => { voiceHook.dict?.(state, reason); document.querySelectorAll('.micb').forEach(b => { const on = state === 'listening' && b.dataset.mic === target?.id; b.classList.toggle('on', on); b.textContent = on ? 'Parar' : 'Falar'; }); }); }
  tts?.onState?.(({ state, reason }) => voiceHook.tts?.(state, reason));
  return hasVoice();
}
// O microfone só abre se start() for a primeira coisa a correr no clique ou na tecla.
let noLang = false;
export function mic(id, onFail) {
  if (!dict) return; const el = $(id); if (target === el && dict.active?.()) { dict.stop(); return; }
  const p = dict.start(noLang ? undefined : { language: lang() }); hush(); target = el; base = el.value;
  p?.catch?.(e => { if (e?.code === 'not_granted') { dict = null; document.body.classList.remove('mic'); } else if (e?.code === 'unavailable' && !noLang) noLang = true; onFail?.(e?.code || 'upstream_error'); });
}
export const stopMic = async () => { if (dict?.active?.()) try { await dict.stop(); } catch { } target = null; };
// Lê em voz alta, a seguir ao que já estiver a ser dito. Devolve '' se correu bem, ou o código da falha.
const forEar = t => String(t).replace(/€\s?(-?[\d.,]*\d)\s?(bn|M|K)?\b/g, (_, n, u) => n + ({ bn: ' billion', M: ' million', K: ' thousand' }[u] || '') + ' euros').replace(/(\d)\s?M\s?€/g, '$1 milhões de euros').replace(/(\d)\s?K\s?€/g, '$1 mil euros').replace(/(\d)K\b/g, (_, n) => n + (lang() === 'pt' ? ' mil' : ' thousand')).replace(/(\d)M\b/g, (_, n) => n + (lang() === 'pt' ? ' milhões' : ' million')).replace(/\s?€\s?/g, ' euros ').replace(/ euros ([?.,;)])/g, ' euros$1').replace(/−/g, '-').slice(0, 1900);
export const speak = async (t, l, voice) => { if (!tts) return 'unavailable'; try { await (tts.add || tts.speak)([{ text: forEar(t), language: l === 'pt' ? 'pt-BR' : 'en', ...(voice ? { voice } : {}) }]); return ''; } catch (e) { if (e?.code === 'not_granted') tts = null; return e?.code || 'upstream_error'; } };
export const say = (t, lang = 'en') => { if (tts && prefs().voice) tts.speak(String(t).slice(0, 1900), { language: lang === 'pt' ? 'pt-BR' : 'en' }).catch(() => { }); };
export const hush = () => { try { tts?.stop(); } catch { } };
export const area = (id, ph, rows = 6) => `<div class="area"><textarea id="${id}" rows="${rows}" placeholder="${esc(ph)}" aria-label="${esc(ph)}"></textarea><button type="button" class="micb quiet" data-mic="${id}">Falar</button></div>`;
// Registo de sessões e caderno de erros.
export const save = s => put('sessions', uid(), { at: Date.now(), day: day(), ...s });
export const sessions = () => list('sessions').sort((a, b) => a.at - b.at);
const DUE = [2, 7, 21], DAY = 864e5;
export function addError(type, kind, note) { const id = type + '_' + String(kind).replace(/[^a-z0-9]/gi, '-'), o = S.data.errors[id]; return put('errors', id, { type, kind, note: note || '', count: (o?.count || 0) + 1, stage: 0, due: Date.now() + DUE[0] * DAY, at: Date.now(), done: false }); }
export function passError(id, ok) { const o = S.data.errors[id]; if (!o) return; const stage = ok ? o.stage + 1 : 0; return put('errors', id, { ...o, count: o.count + (ok ? 0 : 1), stage, done: stage >= 3, due: Date.now() + (DUE[Math.min(stage, 2)]) * DAY }); }
export const dueErrors = () => list('errors').filter(e => !e.done && e.due <= Date.now() + 6e4 * 60 * 6).sort((a, b) => a.due - b.due);
export const ERRN = { 'generic structure': 'Estrutura genérica', 'no priority': 'Sem prioridade', 'silent hypothesis': 'Hipótese por dizer', 'too many questions': 'Perguntas a mais', calculation: 'Erro de contas', 'silent maths': 'Contas em silêncio', 'number without meaning': 'Número sem significado', 'exhibit only described': 'Gráfico só descrito', 'loose ideas': 'Ideias soltas', 'ignored hint': 'Pista ignorada', 'long answer': 'Resposta longa', 'chronological synthesis': 'Síntese pela ordem do que fizeste', 'generic risk': 'Risco genérico', 'missing risk or next step': 'Falta risco ou próximo passo', 'we instead of I': '«Nós» em vez de «eu»', 'story without tension': 'História sem tensão', 'generic motivation': 'Motivação genérica' };
export const errName = k => ERRN[k] || KIND[k] || k;
export const typeName = t => MATH[t]?.n || EXHIBITS[t.replace('X_', '')]?.n || SK[t] || { S1: 'Estimativa de mercado', R1: 'Números de referência', case: 'Caso completo', fit: 'Entrevista pessoal' }[t] || t;
export const SK = { structure: 'Estrutura', clarify: 'Perguntas iniciais', hypothesis: 'Hipótese', brainstorm: 'Ideias', sowhat: 'E então?', synthesis: 'Síntese', twist: 'Reagir a um dado novo', mathplan: 'Planear a conta', insight: 'Observação ou insight', conditions: 'Só avançar se', assumptions: 'Atacar os pressupostos', missing: 'Falta um dado', rightq: 'Conta certa, pergunta errada', finderror: 'Descobrir o erro' };
// Nível por tipo: sobe com 85% de acerto dentro do tempo, desce abaixo de 60%, medido nos últimos 12 itens.
export function levels() { const L = {}; for (const s of sessions()) for (const i of s.items || []) { const o = L[i.t] ||= { lv: 1, h: [], n: 0, ok: 0 }; if (i.l !== o.lv && !o.h.length) o.lv = i.l; o.n++; o.ok += i.ok ? 1 : 0; if (i.l === o.lv) o.h.push(i); if (o.h.length > 12) o.h.shift(); if (o.h.length >= 8) { const a = o.h.filter(x => x.ok).length / o.h.length, f = o.h.filter(x => x.s <= x.g * 1.15).length / o.h.length; if (a >= .85 && f >= .5 && o.lv < 3) { o.lv++; o.h = []; } else if (a < .6 && o.lv > 1) { o.lv--; o.h = []; } } } return L; }
export const levelOf = t => levels()[t]?.lv || 1;
// Corretor: quadro com nota, citação e razão.
const all = { ...RUB, ...FITRUB };
export function scoreHTML(g) { return `<div class="scores">${Object.entries(g.scores).map(([k, s]) => `<div class="sc"><b>${esc(all[k]?.[0] || k)}</b><span class="pips" aria-label="${s.score == null ? 'não testado' : nota(s.score) + ' em 5'}">${[1, 2, 3, 4, 5].map(i => `<i class="${s.score != null && i <= Math.round(s.score) ? 'on' : ''}"></i>`).join('')}</span><span class="n">${s.score == null ? '–' : nota(s.score)}</span><p>${s.quote ? `<q>${esc(s.quote)}</q> ` : ''}${esc(s.why)}${s.unsure ? ' <em>Nota incerta: as avaliações discordaram.</em>' : ''}</p></div>`).join('')}</div>`; }
export const feedHTML = g => `${g.strong ? `<p><b>Correu bem.</b> ${esc(g.strong)}</p>` : ''}${g.fix ? `<p class="mark"><b>A corrigir primeiro.</b> ${esc(g.fix)}</p>` : ''}${scoreHTML(g)}${g.better ? `<h3>Uma versão melhor</h3><blockquote>${esc(g.better)}</blockquote>` : ''}`;
export function vote(g) { const v = Object.values(g.scores).map(s => s.score).filter(x => x != null); if (v.length < 4) return 'Sem dados que cheguem'; const lo = v.filter(x => x <= 2).length; if (v.some(x => x < 1.5) || lo >= 2) return 'Ainda não passava'; if (!v.some(x => x < 3) && v.filter(x => x >= 4.5).length >= 2) return 'Passava com distinção'; if (!v.some(x => x < 3) && v.filter(x => x >= 4).length >= 3) return 'Passava'; return 'No limite'; }
export const avg = g => { const v = Object.values(g?.scores || {}).map(s => s.score).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
export const nav = {};   // preenchido pela aplicação: open(ecrã), home()
export const wait = t => `<p class="wait" role="status">${t}</p>`;
