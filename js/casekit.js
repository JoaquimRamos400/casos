// Peças comuns aos motores de casos.
export const M = 1e6, K = 1e3, T = { rel: .03 };
export const d = (id, l, v, tag = 'ask') => ({ id, l, v, tag });          // tag: given (no enunciado), ask (só a pedido), noise (distrator)
export const q = (k, ask, o = {}) => ({ k, ask, ...o });
export const calc = (ask, ans, unit, steps, hints, tol = T) => q('math', ask, { ans, unit, steps, hints, tol });
export const tab = (title, head, rows, note) => ({ kind: 'table', title, head, rows, note });
