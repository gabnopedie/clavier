import { api } from "./api";

export async function fazerPrevia(arquivo) {
  const formulario = new FormData();
  formulario.append("partitura", arquivo);
  const resposta = await api.post("/previas", formulario);
  return resposta.data;
}

export async function salvarPrevia(chave) {
  const resposta = await api.post(`/previas/${chave}/salvar`);
  return resposta.data;
}
