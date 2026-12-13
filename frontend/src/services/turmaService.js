import { api } from "./api";

export async function buscarTurma() {
  const resposta = await api.get("/turma");
  return resposta.data;
}

export async function alterarNivelAluno(id, nivel) {
  const resposta = await api.patch(`/turma/alunos/${id}`, { nivel });
  return resposta.data;
}

export async function entrarNaTurma(codigo) {
  const resposta = await api.post("/turma/entrar", { codigo });
  return resposta.data;
}
