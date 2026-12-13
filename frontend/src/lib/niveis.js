export const NIVEIS = [
  { valor: "iniciante", rotulo: "iniciante" },
  { valor: "intermediario", rotulo: "intermediário" },
  { valor: "avancado", rotulo: "avançado" },
];

export function rotuloNivel(valor) {
  return NIVEIS.find((n) => n.valor === valor)?.rotulo ?? "sem nível";
}

export const STATUS = {
  enviada: "nova",
  estudando: "estudando",
  concluida: "concluída",
};

const ROTULOS_PROFESSOR = {
  tranquila: "tranquila para o aluno",
  adequada: "no nível do aluno",
  desafiadora: "um bom desafio",
  acima: "acima do nível do aluno",
};

export function relacaoParaProfessor(relacao) {
  return relacao && { ...relacao, rotulo: ROTULOS_PROFESSOR[relacao.chave] };
}
