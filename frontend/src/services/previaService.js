import { api } from "./api";

export async function salvarPrevia(chave) {
  const resposta = await api.post(`/previas/${chave}/salvar`);
  return resposta.data;
}
