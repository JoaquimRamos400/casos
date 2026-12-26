// Guarda o progresso na base de dados privada da página. Sem ela, usa este navegador.
let db = null; const mem = {};
const within = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('tempo')), ms))]);
const COL = ['sessions', 'errors', 'stories', 'prefs'];
const ls = { get(c) { try { return JSON.parse(localStorage.getItem('tc-' + c) || '{}'); } catch { return {}; } }, set(c, v) { try { localStorage.setItem('tc-' + c, JSON.stringify(v)); } catch { } } };
export const S = { data: mem, mode: 'local', error: '' };
const later = (k, v) => { const p = ls.get('pending'); p[k] = v; ls.set('pending', p); };
export async function open() {
  for (const c of COL) mem[c] = ls.get(c);
  try { db = window.claude?.use ? await within(window.claude.use('db'), 8000) : null; } catch { db = null; }
  if (!db) { if (window.claude?.use) S.error = 'O progresso guardado na nuvem não abriu. O que fizeres agora fica neste navegador e é enviado na próxima vez.'; return S; }
  try {
    for (const c of COL) { const s = await within(db.collection(c).get(), 10000), o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); mem[c] = o; }
    S.mode = 'nuvem';
    // Envia o que ficou só neste navegador enquanto a ligação falhou.
    const late = ls.get('pending'); ls.set('pending', {}); for (const k in late) { const [c, id] = k.split('/'); if (!mem[c][id]) await put(c, id, late[k]); }
  } catch { S.error = 'Não consegui ler o progresso guardado. O que fizeres agora fica neste navegador e é enviado na próxima vez.'; S.mode = 'local'; db = null; }
  return S;
}
const queue = {};
export function put(c, id, v) {
  v = JSON.parse(JSON.stringify(v)); mem[c][id] = v; const k = c + '/' + id;
  if (!db) { const o = ls.get(c); o[id] = v; ls.set(c, o); if (window.claude?.use) later(k, v); return Promise.resolve(); }
  return queue[k] = (queue[k] || Promise.resolve()).then(() => db.doc(k).set(v)).catch(() => { later(k, v); S.error = 'Um registo não foi guardado na nuvem. Ficou neste navegador e volto a tentar quando abrires a página.'; });
}
export function del(c, id) { delete mem[c][id]; if (db) return db.doc(c + '/' + id).delete().catch(() => { S.error = 'Não consegui apagar o registo.'; }); const o = ls.get(c); delete o[id]; ls.set(c, o); return Promise.resolve(); }
export const list = c => Object.entries(mem[c] || {}).map(([id, v]) => ({ ...v, id }));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
// Três modos: mix (entrevista em inglês, correções e menus em português), en e pt.
const MODES = { mix: { lang: 'en', fb: 'pt', ui: 'pt' }, en: { lang: 'en', fb: 'en', ui: 'en' }, pt: { lang: 'pt', fb: 'pt', ui: 'pt' } };
const DEF = { mode: 'mix', firm: 'bcg', caseDays: [2, 4, 6], voice: false, interview: '' };
export const prefs = () => { const p = { ...DEF, ...(mem.prefs?.main || {}) }; return { ...p, ...MODES[p.mode] || MODES.mix }; };
export const setPrefs = o => put('prefs', 'main', { ...prefs(), ...o });
