export const COMPASSOS = ["2/2", "2/4", "3/4", "4/4", "6/8"];

const ACENTOS = {
  "2/2": ["forte", "fraco"],
  "2/4": ["forte", "fraco"],
  "3/4": ["forte", "fraco", "fraco"],
  "4/4": ["forte", "fraco", "medio", "fraco"],
  "6/8": ["forte", "fraco", "fraco", "medio", "fraco", "fraco"],
};

export function acentosDoCompasso(formula) {
  if (ACENTOS[formula]) return ACENTOS[formula];
  const [numerador, denominador] = formula.split("/").map(Number);
  const tempos = numerador > 0 ? numerador : 4;
  const composto = denominador === 8 && tempos % 3 === 0 && tempos > 3;
  return Array.from({ length: tempos }, (_, i) => (i === 0 ? "forte" : composto && i % 3 === 0 ? "medio" : "fraco"));
}

export function opcoesDeCompasso(formula) {
  return formula && !COMPASSOS.includes(formula) ? [...COMPASSOS, formula] : COMPASSOS;
}
