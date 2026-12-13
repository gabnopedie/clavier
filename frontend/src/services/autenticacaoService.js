import { api } from "./api";

export async function entrar(credenciais) {
  const resposta = await api.post("/autenticacao/entrar", credenciais);
  return resposta.data;
}

export async function cadastrar(dados) {
  const resposta = await api.post("/autenticacao/cadastro", dados);
  return resposta.data;
}

export async function buscarUsuarioAtual() {
  const resposta = await api.get("/autenticacao/eu");
  return resposta.data;
}
