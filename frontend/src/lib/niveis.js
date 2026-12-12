// a chave vai para a API; o rótulo aparece na tela
export const niveis = [
  { chave: "iniciante", rotulo: "iniciante", valor: 1 },
  { chave: "intermediario", rotulo: "intermediário", valor: 2 },
  { chave: "avancado", rotulo: "avançado", valor: 3 },
];

export function encontrarNivel(chave) {
  return niveis.find((n) => n.chave === chave);
}
