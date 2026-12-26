// Passa o treino entre o computador e o telemóvel com um código copiado e colado. A página do claude.ai não pode ler outros sites.
import { S, put, list } from './store.js';
import { sessions, btn, day, $ } from './ui.js';
import { ui } from './apt.js';
import { marca, juntaMarca } from './marca.js';
const DIAS = 30, SF = ['at', 'day', 'kind', 'title', 'secs', 'score', 'of', 'level', 'avg', 'drill', 'test', 'sub', 'next', 'skills', 'items', 'q'], IF = ['t', 'f', 'l', 'ok', 's', 'g', 'k', 'c', 'id', 'dk'], EF = ['type', 'kind', 'note', 'count', 'stage', 'due', 'at', 'done'];
const so = (o, f) => Object.fromEntries(f.filter(k => o?.[k] != null).map(k => [k, o[k]]));
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const por = async (u, T) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
// lado: 'tel' ou 'pc'. Cada um só envia o que foi feito nele.
export async function pack(lado) {
  const de = Date.now() - DIAS * 864e5, s = sessions().filter(x => x.at > de && (x.kind === 'movel') === (lado === 'tel')).map(x => ({ id: x.id, ...so(x, SF), ...(x.items ? { items: x.items.map(i => so(i, IF)) } : {}), ...(x.q ? { q: x.q.map(i => so(i, IF)) } : {}) }));
  const u = new TextEncoder().encode(JSON.stringify({ v: 1, de: lado, m: marca(), s, e: list('errors').filter(x => x.at > de).map(x => ({ id: x.id, ...so(x, EF) })) }));
  let z = null; try { z = await por(u, CompressionStream); } catch { } return { n: s.length || (marca() ? 1 : 0), code: (z ? 'CASOS1.' + b64(z) : 'CASOS0.' + b64(u)) + '.FIM' };
}
// O texto colado não é de confiança: só passam campos conhecidos, com o tipo certo.
const nu = (x, a, b) => typeof x === 'number' && isFinite(x) ? Math.min(b, Math.max(a, x)) : undefined, tx = (x, n = 40) => typeof x === 'string' && x.length <= n && /^[\w .-]*$/.test(x) ? x : undefined, limpo = o => JSON.parse(JSON.stringify(o)), okId = x => typeof x === 'string' && /^[\w-]{1,60}$/.test(x) && x !== '__proto__';
const item = i => limpo({ t: tx(i?.t), f: tx(i?.f), l: nu(i?.l, 1, 3), ok: i?.ok === true, s: nu(i?.s, 0, 3600), g: nu(i?.g, 1, 3600), k: tx(i?.k), c: nu(i?.c, 0, .9), id: tx(i?.id), dk: i?.dk ? 1 : undefined });
export async function unpack(txt, lado) {
  const m = String(txt).replace(/\s+/g, '').match(/CASOS([01])\.([A-Za-z0-9+/=]+)(\.FIM)?/); if (!m) throw new Error('nada'); if (!m[3]) throw new Error('cortado');
  let o; try { const u = un64(m[2]); o = JSON.parse(new TextDecoder().decode(m[1] === '1' ? await por(u, DecompressionStream) : u)); } catch { throw new Error('estragado'); }
  if (o?.v !== 1 || !Array.isArray(o.s) || !Array.isArray(o.e)) throw new Error('estragado'); if (o.de === lado) throw new Error('mesmo');
  const agora = Date.now() + 864e5, s = [], e = [];
  for (const x of o.s.slice(0, 2000)) { const at = nu(x?.at, 0, 1e14); if (!okId(x?.id) || !at || at > agora) continue; const k = o.de === 'tel' ? 'movel' : tx(x.kind); if (!k || (o.de !== 'tel' && k === 'movel')) continue;
    s.push([x.id, limpo({ at, day: /^\d{4}-\d\d-\d\d$/.test(x.day) ? x.day : day(new Date(at)), kind: k, title: String(x.title || '').slice(0, 80), secs: nu(x.secs, 0, 36000) || 0, score: nu(x.score, 0, 1000), of: nu(x.of, 0, 1000), level: nu(x.level, 1, 3), avg: nu(x.avg, 0, 5), drill: tx(x.drill), test: tx(x.test), sub: tx(x.sub), next: nu(x.next, 1, 3), skills: x.skills && typeof x.skills === 'object' ? Object.fromEntries(Object.entries(x.skills).filter(([a, b]) => okId(a) && nu(b, 0, 5) != null).slice(0, 20).map(([a, b]) => [a, nu(b, 0, 5)])) : undefined, items: Array.isArray(x.items) ? x.items.slice(0, 200).map(item) : undefined, q: Array.isArray(x.q) ? x.q.slice(0, 200).map(item) : undefined })]); }
  for (const x of o.e.slice(0, 500)) { const at = nu(x?.at, 0, agora); if (okId(x?.id) && at && tx(x.type) && tx(x.kind)) e.push([x.id, { type: x.type, kind: x.kind, note: String(x.note || '').slice(0, 300), count: nu(x.count, 1, 999) || 1, stage: nu(x.stage, 0, 3) || 0, due: nu(x.due, 0, 1e14) || Date.now(), at, done: x.done === true }]); }
  return { s, e, m: o.m };
}
// O mesmo registo tem sempre o mesmo nome, por isso juntar duas vezes não conta a dobrar. Uma série que ficou a meio é completada.
export async function merge({ s, e, m }) {
  const lido = juntaMarca(m);
  const T = [], novos = s.filter(([id, x]) => { const v = S.data.sessions[id]; return !v || (v.kind === x.kind && (x.of || 0) > (v.of || 0)); }), min = novos.reduce((a, [id, x]) => a + x.secs - (S.data.sessions[id]?.secs || 0), 0) / 60;
  for (const [id, x] of novos) T.push(put('sessions', id, x)); for (const [id, x] of e) if (!S.data.errors[id] || S.data.errors[id].at < x.at) T.push(put('errors', id, x)); await Promise.all(T); return { n: novos.length, min, lido };
}
const ERRO = () => ({ nada: ui('Não encontrei o código. Começa por CASOS e acaba em FIM.', 'I could not find the code. It starts with CASOS and ends with FIM.'), cortado: ui('O código chegou cortado. Copia-o outra vez, até à palavra FIM.', 'The code was cut off. Copy it again, up to the word FIM.'), estragado: ui('O código não se consegue ler. Copia-o outra vez.', 'The code cannot be read. Copy it again.'), mesmo: ui('Este código foi feito aqui. Cola-o no outro aparelho.', 'This code was made here. Paste it on the other device.') });
export function passar(lado) {
  const tel = lado === 'tel', la = tel ? ui('computador', 'computer') : ui('telemóvel', 'phone'); let c = null; const diz = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  return { title: tel ? ui('Ligar ao computador', 'Link to the computer') : ui('Ligar ao telemóvel', 'Link to the phone'),
    html: () => '<h2>' + ui('Trazer o treino do ' + la, 'Bring in the practice from your ' + la) + '</h2><p>' + (tel ? ui('Na Sala de Casos, abre Progresso, «Ligar ao telemóvel», e copia o código de lá. Cola-o aqui.', 'In Sala de Casos, open Progress, “Link to the phone”, and copy the code there. Paste it here.') : ui('Na aplicação do telemóvel, abre Progresso, «Ligar ao computador», e envia o código para ti, por exemplo por WhatsApp. Cola-o aqui.', 'In the phone app, open Progresso, “Ligar ao computador”, and send yourself the code, for example by WhatsApp. Paste it here.')) + '</p><label for="pcod">' + ui('Código', 'Code') + '</label><textarea id="pcod" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="acts">' + btn('pjoin', ui('Juntar', 'Add it'), 'main') + '<span id="pres" role="status"></span></p><h2>' + ui('Levar o treino daqui para o ' + la, 'Take the practice from here to your ' + la) + '</h2><p>' + ui('O código leva o que fizeste aqui nos últimos 30 dias: minutos, respostas, erros a rever e o marcador do livro. Podes enviá-lo as vezes que quiseres, que nada conta a dobrar.', 'The code carries what you did here in the last 30 days: minutes, answers, mistakes to review and the bookmark in the book. Send it as often as you like, nothing counts twice.') + '</p><p class="acts">' + (tel && navigator.share ? btn('pshare', ui('Enviar o código', 'Send the code'), 'main') : '') + btn('pcopy', ui('Copiar o código', 'Copy the code'), tel && navigator.share ? '' : 'main') + '<span id="pcop" role="status"></span></p><textarea id="pout" rows="3" readonly hidden aria-label="' + ui('Código para copiar', 'Code to copy') + '"></textarea>',
    // Preparado antes do toque: o Safari só deixa copiar logo a seguir ao clique.
    async shown() { c = await pack(lado); },
    act: {
      async pjoin() { const v = $('pcod').value; if (!v.trim()) return; diz('pres', ui('A juntar…', 'Adding…')); try { const r = await merge(await unpack(v, lado)); if (!$('pcod')) return; $('pcod').value = ''; const m = sessions().filter(s => s.day === day()).reduce((a, s) => a + (s.secs || 0), 0) / 60; diz('pres', (r.n ? ui('Juntei ', 'Added ') + r.n + (r.n === 1 ? ui(' série, ', ' session, ') : ui(' séries, ', ' sessions, ')) + Math.round(r.min) + ' min. ' : ui('Já estava tudo cá. ', 'It was all here already. ')) + ui('Total de hoje: ', 'Total today: ') + Math.round(m) + ' min.' + (r.lido ? ui(' O marcador do livro também veio.', ' The bookmark in the book came too.') : '') + (S.error ? ' ' + S.error : '')); } catch (x) { diz('pres', ERRO()[x.message] || ERRO().estragado); } },
      async pcopy() { if (!c) return; if (!c.n) return diz('pcop', ui('Ainda não há treino daqui para levar.', 'There is no practice from here to take yet.')); try { await navigator.clipboard.writeText(c.code); diz('pcop', ui('Copiado.', 'Copied.')); } catch { const o = $('pout'); o.hidden = false; o.value = c.code; o.focus(); o.select(); diz('pcop', ui('Copia o texto da caixa.', 'Copy the text in the box.')); } },
      async pshare() { if (!c) return; if (!c.n) return diz('pcop', ui('Ainda não há treino daqui para levar.', 'There is no practice from here to take yet.')); try { await navigator.share({ text: c.code }); } catch (x) { if (x?.name !== 'AbortError') diz('pcop', ui('Não abriu. Usa «Copiar o código».', 'It did not open. Use “Copy the code”.')); } }
    } };
}
