import { api } from "./api";

export async function listarRepertorio() {
  const resposta = await api.get("/repertorio");
  return resposta.data;
}

export async function enviarRepertorio(dados) {
  const resposta = await api.post("/repertorio", dados);
  return resposta.data;
}

export async function atualizarStatus(id, status) {
  const resposta = await api.patch(`/repertorio/${id}`, { status });
  return resposta.data;
}
