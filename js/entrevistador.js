// Guião para quem faz de entrevistador sem perceber de consultoria. Página pública: só casos inventados, nada do utilizador.
import { setLang, inLang, esc, num, eur, big, lang, newSeed } from './core.js';
import { makeCase, ENGINES } from './cases.js';
import { render } from './exhibits.js';
const app = document.getElementById('app'), KS = Object.keys(ENGINES), P = new URLSearchParams(location.hash.slice(1));
let g = { n: +P.get('n') || 0, l: P.get('l') === 'pt' ? 'pt' : 'en', p: 0, a: {}, fix: '', dado: {}, t0: 0 }, timer = 0;
// O número do caso diz o tipo e o sorteio, para se poder repetir o mesmo caso.
const novo = () => 1000 + newSeed() % 9000, caso = () => inLang(g.l, () => makeCase({ engine: KS[g.n % KS.length], seed: g.n * 131, level: 2 }));
const btn = (a, t, c = '', d = '') => '<button type="button" class="' + c + '" data-a="' + a + '" data-d="' + d + '">' + t + '</button>';
const ler = h => '<blockquote class="ler" lang="' + g.l + '">' + h + '</blockquote>', E = (pt, en) => g.l === 'en' ? en : pt;
const val = (v, u) => inLang(g.l, () => u === '€' ? g.l === 'pt' ? eur(v) : (v < 0 ? '-€' : '€') + big(Math.abs(v), 2) : num(v, 2) + (u === '%' ? '%' : ' ' + u));
const margem = q => { const t = Math.max((q.tol?.rel || 0) * Math.abs(q.ans), q.tol?.abs || 0); return t ? 'Aceita qualquer valor entre ' + esc(val(q.ans - t, q.unit)) + ' e ' + esc(val(q.ans + t, q.unit)) + '.' : 'Aceita só este valor, com arredondamentos.'; };
const lis = (l, c = 'steps') => '<ol class="' + c + '" lang="' + g.l + '">' + l.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>';
const dados = c => '<h3>Se pedir dados</h3><p>Toca no dado que te pedir e lê o valor. Só dás o que for pedido.</p><div class="dados" lang="' + g.l + '">' + c.data.map((d, i) => '<button type="button" data-a="dado" data-d="' + i + '" aria-pressed="' + !!g.dado[i] + '"><b>' + esc(d.l) + '</b>' + (g.dado[i] ? '<span>' + esc(d.v) + '</span>' : '') + '</button>').join('') + '</div><p>Se pedir outra coisa, diz:</p>' + ler(E('Não tenho esse dado. Para que é que ele te servia?', 'I do not have that data. What would you use it for?'));
const AV = [['objetivo', 'Repetiu o problema e perguntou qual era o objetivo antes de começar?'], ['plano', 'Apresentou um plano com três ou quatro partes que percebeste à primeira?'], ['must', ''], ['contas', 'Acertou nas contas, com uma pista no máximo em cada uma?'], ['voz', 'Pensou em voz alta, sem silêncios de mais de meio minuto?'], ['decisao', 'Acabou com uma decisão clara logo na primeira frase?'], ['risco', 'Disse um risco e o que fazer a seguir?']];
const ELOG = ['Não', 'Mais ou menos', 'Sim'];
function paginas(c) {
  const out = [() => '<h1>Vais fazer de entrevistador</h1><p class="lead">Não precisas de perceber de empresas. A página diz-te o que ler e o que esperar da resposta. Demora cerca de 40 minutos.</p><ol class="steps"><li>As caixas azuis são para ler em voz alta, quando a indicação por cima o pedir. O resto é só para ti.</li><li>Não mostres o ecrã. As respostas estão aqui.</li><li>Dá tempo para pensar. Um minuto de silêncio no início é normal.</li><li>Podes sorrir e dizer «continua», mas não digas se está certo até ao fim.</li></ol><h2>Em que língua fazem o caso?</h2><p class="acts">' + btn('lg', 'Inglês', g.l === 'en' ? 'main' : '', 'en') + btn('lg', 'Português', g.l === 'pt' ? 'main' : '', 'pt') + '</p><p class="dim">Este é o caso número ' + g.n + '. ' + btn('outro', 'Trocar de caso', 'quiet') + '</p>',
    () => '<h1>Apresenta o problema</h1><p>Lê devagar. Podes repetir se te pedir.</p>' + ler('<p>' + esc(c.prompt) + '</p>') + '<h3>Se perguntar pelo objetivo</h3>' + ler(esc(c.goal)) + '<h3>Se fizer uma destas perguntas</h3><dl class="hist" lang="' + g.l + '">' + c.clar.map(x => '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>').join('') + '</dl><p>A qualquer outra pergunta, responde: «' + E('Para já, não tenho essa informação', 'I do not have that information for now') + '.»</p>'];
  c.qs.forEach(q => out.push(() => {
    const e = q.ex != null ? c.ex[q.ex] : null, ask = ler(esc(q.ask));
    if (q.k === 'structure') return '<h1>Pede o plano</h1>' + ask + '<p>Dá-lhe até dois minutos em silêncio para escrever. Depois ouve.</p><h3>O que deve aparecer</h3><p>Não tem de usar estas palavras. Conta se a ideia lá está.</p>' + lis(c.struct) + '<p class="mark"><b>O mais importante:</b> <span lang="' + g.l + '">' + esc(c.must) + '.</span></p><p>Se faltar, não digas o que é. Pergunta apenas:</p>' + ler(E('Há mais alguma coisa que queiras ver?', 'Is there anything else you would look at?')) + dados(c);
    if (q.k === 'exhibit') return '<h1>Mostra o gráfico</h1><p>Toca no botão e vira o ecrã para a outra pessoa. O gráfico aparece sozinho, sem as respostas.</p><p class="acts">' + btn('mostra', 'Mostrar só o gráfico', 'main', q.ex) + '</p>' + ask + '<h3>Uma boa resposta</h3><p lang="' + g.l + '">' + esc(q.model) + '</p><p>Basta dizer a ideia principal com um número.</p>';
    if (q.k === 'math') return '<h1>Pede uma conta</h1>' + ask + '<p class="certo">Resposta: <b>' + esc(val(q.ans, q.unit)) + '</b></p><p>' + margem(q) + '</p>' + (q.hints?.length ? '<h3>Se parar mais de um minuto</h3><p>Lê uma pista de cada vez, por esta ordem.</p>' + q.hints.map(h => ler(esc(h))).join('') : '') + '<details><summary>Ver como se faz a conta</summary>' + lis(q.steps) + '</details>' + dados(c);
    if (q.k === 'brainstorm') return '<h1>Pede ideias</h1>' + ask + '<p>Deixa falar dois minutos. Conta em quantos destes grupos teve ideias. Outras ideias com sentido também valem.</p>' + lis(q.groups || []) + '<p>Quando parar, pergunta uma vez:</p>' + ler(E('Que mais?', 'What else?'));
    if (q.k === 'twist') return '<h1>Traz uma novidade</h1>' + ask + '<h3>Uma boa resposta</h3><p lang="' + g.l + '">' + esc(q.model) + '</p><p>Vê se explica porque muda ou não muda de opinião.</p>';
    return '<h1>Pede a recomendação</h1>' + ask + '<p>Tem um minuto. O que deves ouvir, por esta ordem:</p><dl class="hist" lang="' + g.l + '"><dt>A decisão</dt><dd>' + esc(c.rec) + '</dd><dt>A razão</dt><dd>' + esc(c.insight) + '</dd><dt>Um risco</dt><dd>' + esc(c.risk) + '</dd><dt>O próximo passo</dt><dd>' + esc(c.next) + '</dd></dl><p>Uma decisão diferente também serve, se a razão for boa: <span lang="' + g.l + '">' + esc(c.alt) + '</span></p>';
  }));
  out.push(() => '<h1>Avalia</h1><p>Responde pelo que ouviste e não pelo que achas que a pessoa sabe.</p>' + AV.map(([k, t]) => '<fieldset class="aval"><legend>' + (t || 'Falou disto no plano ou mais tarde: <span lang="' + g.l + '">' + esc(c.must) + '</span>?') + '</legend><div>' + ELOG.map((x, i) => '<button type="button" data-a="av" data-d="' + k + '-' + i + '" aria-pressed="' + (g.a[k] === i) + '">' + x + '</button>').join('') + '</div></fieldset>').join('') + '<label for="fix"><b>O que deve corrigir primeiro?</b></label><textarea id="fix" rows="3" maxlength="400">' + esc(g.fix) + '</textarea>' + nota(c));
  return out;
}
function nota(c) {
  const v = AV.map(x => g.a[x[0]]), f = v.filter(x => x == null).length; if (f) return '<p class="note" role="status">' + (f === 1 ? 'Falta uma resposta' : 'Faltam ' + f + ' respostas') + ' para dar a nota.</p>';
  const s = v.reduce((a, x) => a + x, 0), n = Math.max(1, Math.min(5, 1 + Math.round(s / 14 * 4)));
  return '<div class="res ok" role="status"><h3>Nota: ' + n + ' em 5</h3><p>É só uma ajuda para comparar um treino com outro. Conversem primeiro sobre o que correu bem.</p><textarea id="txt" rows="6" readonly aria-label="Resumo para enviar">' + esc(resumo(n)) + '</textarea><p class="acts">' + btn('copia', 'Copiar o resumo', 'main') + '<span id="st" role="status"></span></p></div><details><summary>Ver a solução com a outra pessoa</summary><p lang="' + g.l + '">' + esc(c.insight) + ' ' + esc(c.rec) + '</p></details>';
}
const resumo = n => 'Caso ' + g.n + ': nota ' + n + ' em 5.\n' + AV.filter(([k]) => g.a[k] < 2).map(([k, t]) => 'A melhorar: ' + (t || 'Falou do ponto mais importante do plano?').replace(/\?$/, '') + ' (' + ELOG[g.a[k]].toLowerCase() + ')').join('\n') + (g.fix ? '\nCorrigir primeiro: ' + g.fix : '');
function draw(topo = true) {
  const c = caso(), L = paginas(c), u = L.length - 1; g.p = Math.min(g.p, u); setLang(g.l);
  app.innerHTML = (g.p ? '<p class="meta"><span>Passo ' + g.p + ' de ' + u + '</span><span id="tempo" class="clock" role="timer"></span></p><div class="bar" aria-hidden="true"><i style="width:' + g.p / u * 100 + '%"></i></div>' : '') + L[g.p]() + '<div class="fim ' + (g.p ? '' : 'um') + '">' + (g.p ? btn('ant', 'Anterior') : '') + (g.p < u ? btn('seg', g.p ? 'Seguinte' : 'Começar', 'main') : btn('outro', 'Outro caso')) + '</div>';
  history.replaceState(null, '', '#n=' + g.n + '&l=' + g.l); if (topo) scrollTo(0, 0); tick();
}
function tick() { const e = document.getElementById('tempo'); if (!e || !g.t0) return; const s = Math.floor((Date.now() - g.t0) / 1e3); e.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' de 40:00'; e.classList.toggle('late', s > 2400); }
timer = setInterval(tick, 1000);
const ACT = {
  lg(d) { g.l = d; draw(false); }, outro() { g = { ...g, n: novo(), p: 0, a: {}, fix: '', dado: {}, t0: 0 }; draw(); }, seg() { g.p++; g.t0 ||= Date.now(); draw(); }, ant() { g.p--; draw(); }, dado(d) { g.dado[d] = !g.dado[d]; draw(false); },
  av(d) { const [k, i] = d.split('-'); g.a[k] = +i; draw(false); document.querySelector('[data-d="' + d + '"]')?.focus({ preventScroll: true }); },
  mostra(d) { const e = caso().ex[+d]; setLang(g.l); app.innerHTML = '<figure class="ex" lang="' + g.l + '"><figcaption>' + esc(e.title) + '</figcaption>' + render(e) + '</figure><p class="acts">' + btn('volta', 'Voltar ao guião', 'main') + '</p>'; scrollTo(0, 0); }, volta() { draw(); },
  async copia() { const t = document.getElementById('txt'); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch { } } document.getElementById('st').textContent = ok ? 'Copiado.' : 'Seleciona o texto e copia-o.'; }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a]?.(b.dataset.d); });
document.addEventListener('input', e => { if (e.target.id === 'fix') { g.fix = e.target.value; const t = document.getElementById('txt'); if (t) t.value = resumo(+/nota (\d)/.exec(t.value)[1]); } });
if (!g.n) g.n = novo(); draw();
