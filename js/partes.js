// Partes do caso para responder a tocar, sem escrever. Servem o telemóvel, a página Treinar e o caso passo a passo.
import { RNG, lang } from './core.js';
import { tl, ui } from './apt.js';
import { makeCase, ENGINES } from './cases.js';
import { mathItem } from './math.js';
// As explicações seguem a língua dos menus, exceto no caso passo a passo, onde seguem o botão PT/EN.
let voz = null; const wy = (pt, en) => voz ? voz === 'en' ? en : pt : ui(pt, en);
export const comVoz = (l, f) => { voz = l; try { return f(); } finally { voz = null; } };
export const PARTES = ['p_perg', 'p_est', 'p_err', 'p_dec', 'p_ord'];
export const nomes = () => ({
  p_perg: [wy('A primeira pergunta', 'The first question'), wy('Escolher a pergunta que muda o caminho', 'Choose the question that changes the path'), wy('Imagina a resposta. Se, fosse ela qual fosse, fizesses o mesmo a seguir, a pergunta não serve.', 'Imagine the answer. If you would do the same whatever it was, the question is no use.')],
  p_est: [wy('A melhor estrutura', 'The best structure'), wy('Reconhecer um plano feito para este cliente', 'Recognise a plan made for this client'), wy('Tapa o nome do cliente. Se o plano servisse para qualquer empresa, não é o melhor.', 'Cover the client’s name. If the plan would fit any company, it is not the best one.')],
  p_err: [wy('A conta do colega', 'The colleague’s sum'), wy('Dizer se está certa e onde falha', 'Say if it is right and where it fails'), wy('Faz primeiro uma conta por alto. Só depois olhas para a do colega.', 'Do a rough sum first. Only then look at the colleague’s.')],
  p_dec: [wy('Da conta à decisão', 'From the sum to the decision'), wy('Escolher a recomendação que os números apoiam', 'Choose the recommendation the numbers support'), wy('A resposta que parece óbvia no enunciado falha muitas vezes. Volta aos números.', 'The answer that looks obvious in the prompt often fails. Go back to the numbers.')],
  p_ord: [wy('Recomendar pela ordem certa', 'Recommend in the right order'), wy('Decisão, razão, risco, próximo passo', 'Decision, reason, risk, next step'), wy('Quem decide pode sair da sala ao fim de dez segundos. A decisão vem primeiro.', 'The person deciding may leave the room after ten seconds. The decision comes first.')]
});
const INUTIL = [['Em que ano foi fundada a empresa?', 'What year was the company founded?'], ['Há quantos anos está o diretor-geral no cargo?', 'How long has the CEO been in the job?'], ['Quantos concorrentes existem no mundo inteiro?', 'How many competitors are there in the whole world?'], ['Qual foi a receita de há dez anos?', 'What was revenue ten years ago?'], ['Que outras consultoras já trabalharam para a empresa?', 'Which other consultancies have worked for the company?'], ['Como está organizado o departamento de recursos humanos?', 'How is the human resources department organised?'], ['A empresa já ganhou prémios?', 'Has the company won any awards?'], ['Pode dar-me todos os dados que tem?', 'Can you give me all the data you have?']];
const VAGA = [[['Ainda é cedo para dizer. Pedia mais dados e voltava daqui a um mês.', 'It is too early to say. I would ask for more data and come back in a month.'], ['O cliente pagou por uma decisão. Decide com o que tens e diz o que te faria mudar.', 'The client paid for a decision. Decide with what you have and say what would change your mind.']], [['Fazer um pouco das duas coisas, para não correr riscos.', 'Do a bit of both, so as not to take risks.'], ['Parece prudente, mas não escolhe nada. Os números apontam para um lado.', 'It sounds careful, but it chooses nothing. The numbers point one way.']], [['Fazer o que os concorrentes fizerem.', 'Do whatever the competitors do.'], ['Os concorrentes não têm os mesmos números do que este cliente.', 'The competitors do not have the same numbers as this client.']], [['Criar uma equipa para estudar o assunto.', 'Set up a team to study the matter.'], ['Isso é adiar a resposta. A pergunta era o que fazer.', 'That puts off the answer. The question was what to do.']]];
const GERAL = [['O mercado', 'A concorrência', 'A empresa', 'Os clientes'], ['The market', 'The competition', 'The company', 'The customers']], GERAL2 = [['Pontos fortes', 'Pontos fracos', 'Oportunidades', 'Ameaças'], ['Strengths', 'Weaknesses', 'Opportunities', 'Threats']];
const linha = a => a.map(x => '• ' + x).join('\n'), LI = () => lang() === 'pt' ? 0 : 1, minus = s => s[0].toLowerCase() + s.slice(1);
// Cada construtor usa um sorteio só seu, para a mesma pergunta sair igual nas duas línguas.
const op = (r, certa, outras) => { const o = r.shuffle([certa, ...outras]); return { opts: o, right: o.indexOf(certa) }; };
export function perg(c, seed) {
  const r = RNG(seed), x = c.clar[0], z = r.shuffle(INUTIL).slice(0, 2).map(y => y[LI()]);
  return { fam: 'p_perg', text: c.prompt, q: tl('You may ask one question before you start. Which one?', 'Podes fazer uma pergunta antes de começares. Qual?'), ...op(r, x[0], z), miss: [], why: wy('O entrevistador respondia: ', 'The interviewer would answer: ') + '«' + x[1] + '» ' + wy('Essa resposta muda o que vais ver a seguir. As outras não mudavam nada.', 'That answer changes what you look at next. The others would change nothing.'), time: 40, col: true };
}
export function estr(c, seed) {
  const r = RNG(seed), ks = Object.keys(ENGINES).filter(k => ENGINES[k].type !== c.type), o = makeCase({ engine: r.pick(ks), seed: r.int(1, 1e6), level: 1 }), g = r.pick([GERAL, GERAL2])[LI()], z = op(r, linha(c.struct), [linha(o.struct), linha(g)]);
  return { fam: 'p_est', text: c.prompt, q: tl('Which plan would you present?', 'Que plano apresentavas?'), ...z, miss: z.opts.map(x => x === linha(g) ? wy('Serve para qualquer empresa do mundo. Não mostra que ouviste este problema.', 'It fits any company in the world. It does not show you listened to this problem.') : x === linha(o.struct) ? wy('É um bom plano para outro cliente. Aqui não responde à pergunta.', 'It is a good plan for another client. Here it does not answer the question.') : ''), why: wy('O que não pode faltar neste caso: ', 'What this case cannot do without: ') + c.must + '.', time: 60, col: true };
}
export function decid(c, seed) {
  const r = RNG(seed), V = r.pick(VAGA), nada = V[0][LI()], z = op(r, c.rec, [c.obvious, nada]);
  return { fam: 'p_dec', text: c.prompt, note: tl('What you found: ', 'O que descobriste: ') + c.insight, q: tl('What do you recommend?', 'O que recomendas?'), ...z, miss: z.opts.map(x => x === c.obvious ? wy('É a resposta tentadora. O que descobriste aponta para outro lado.', 'It is the tempting answer. What you found points elsewhere.') : x === nada ? wy(...V[1]) : ''), why: wy('Também se podia defender: ', 'Also defensible: ') + c.alt, time: 60, col: true };
}
export function ordem(c, seed) {
  const ans = [c.rec, c.insight, tl('The main risk: ', 'O principal risco: ') + minus(c.risk), tl('Next step: ', 'Próximo passo: ') + minus(c.next)], n = RNG(seed).shuffle([0, 1, 2, 3]);
  return { fam: 'p_ord', kind: 'order', q: tl('Tap the sentences in the order you would say them to the client.', 'Toca nas frases pela ordem em que as dizias ao cliente.'), list: n.map(i => ans[i]), ans, bad: wy('A ordem não é essa. Pensa em quem ouve: o que quer saber primeiro?', 'That is not the order. Think of the listener: what do they want to know first?'), wrongs: [[[ans[1], ans[0], ans[2], ans[3]], wy('Começaste pela razão. Diz primeiro a decisão: quem ouve quer saber já o que fazer.', 'You started with the reason. Say the decision first: the listener wants to know what to do.')]], why: wy('Primeiro a decisão, depois a razão com números, a seguir o que pode correr mal e no fim o que fazer já.', 'First the decision, then the reason with numbers, then what could go wrong and last what to do now.'), time: 60, col: true };
}
const TIPOS = ['A4', 'A5', 'B1', 'B2', 'B3', 'B5', 'B6', 'B7', 'B10'];
export function colega(seed, level) {
  const r = RNG(seed), pega = () => { for (let i = 0; i < 80; i++) { const t = r.pick(TIPOS), m = mathItem(t, level, r.int(1, 1e9)); if (m.traps?.length && Math.abs(m.traps[0].v - m.ans) > .05 * Math.abs(m.ans)) return m; } throw new Error('sem armadilha'); };
  const m = pega(), t = m.traps[0], bem = r.chance(.3), fmt = v => { const a = Math.abs(v), f = x => x.toLocaleString(lang() === 'pt' ? 'pt-PT' : 'en-US', { maximumFractionDigits: a < 100 ? 1 : 0 }); return f(v) + (m.unit === '%' ? '%' : ' ' + m.unit); }, out = [];
  for (let i = 0; i < 60 && out.length < 2; i++) { const x = pega(); if (x.type !== m.type && !out.includes(x.traps[0].msg) && x.traps[0].msg !== t.msg && !/\d/.test(x.traps[0].msg)) out.push(x.traps[0].msg); }
  const sim = wy('Está certa.', 'It is right.'), meu = t.msg, o = [sim, ...r.shuffle([meu, out[0], out[1]])];
  return { fam: 'p_err', text: m.q + '\n\n' + tl('A colleague says: ', 'Um colega diz: ') + fmt(bem ? m.ans : t.v) + '.', q: tl('What do you tell your colleague?', 'O que dizes ao colega?'), opts: o, right: o.indexOf(bem ? sim : meu), miss: [], why: (bem ? wy('A conta estava certa. ', 'The sum was right. ') : wy('O valor certo é ', 'The right value is ') + fmt(m.ans) + '. '), steps: m.steps, time: 60, col: true };
}
// Em alguns sorteios a resposta óbvia é a certa. Aqui ficam de fora, porque as opções deixavam de se distinguir.
export const semCtrl = s => { while (RNG(s + 77).f() < .3) s++; return s; };
const novo = (seed, level) => makeCase({ seed: semCtrl(seed), level: Math.min(level, 2) });
const FAZ = { p_perg: (l, s) => perg(novo(s, l), s), p_est: (l, s) => estr(novo(s, l), s), p_err: (l, s) => colega(s, l), p_dec: (l, s) => decid(novo(s, l), s), p_ord: (l, s) => ordem(novo(s, l), s) };
export const parte = f => (l, s) => ({ ...FAZ[f](l, s), name: nomes()[f][0] });
