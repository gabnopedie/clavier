import { api } from "./api";

export async function enviarPartitura(arquivo) {
  const formulario = new FormData();
  formulario.append("partitura", arquivo);
  const resposta = await api.post("/analises", formulario);
  return resposta.data;
}

export async function listarAnalises() {
  const resposta = await api.get("/analises");
  return resposta.data;
}

export async function buscarAnalise(id) {
  const resposta = await api.get(`/analises/${id}`);
  return resposta.data;
}

export async function atualizarAnalise(id, dados) {
  const resposta = await api.patch(`/analises/${id}`, dados);
  return resposta.data;
}

export async function salvarBiografia(id, texto) {
  const resposta = await api.patch(`/analises/${id}/biografia`, { texto });
  return resposta.data;
}

export async function excluirAnalise(id) {
  await api.delete(`/analises/${id}`);
}
