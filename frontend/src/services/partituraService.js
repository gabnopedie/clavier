import { api } from "./api";

// filtros: { busca, nivel } viram ?busca=...&nivel=...
export async function listarPartituras(filtros) {
  const resposta = await api.get("/partituras", { params: filtros });
  return resposta.data;
}

export async function buscarPartitura(id) {
  const resposta = await api.get(`/partituras/${id}`);
  return resposta.data;
}
