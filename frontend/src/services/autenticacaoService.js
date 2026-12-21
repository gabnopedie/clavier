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

export async function trocarFoto(foto) {
  const resposta = await api.patch("/autenticacao/eu/foto", { foto });
  return resposta.data;
}

export async function mudarSituacao(dados) {
  const resposta = await api.patch("/autenticacao/eu/situacao", dados);
  return resposta.data;
}

export async function confirmarCodigo(dados) {
  const resposta = await api.post("/autenticacao/confirmar", dados);
  return resposta.data;
}

export async function reenviarCodigo(dados) {
  const resposta = await api.post("/autenticacao/reenviar", dados);
  return resposta.data;
}

export async function pedirNovaSenha(email) {
  const resposta = await api.post("/autenticacao/esqueci-senha", { email });
  return resposta.data;
}

export async function trocarSenha(dados) {
  const resposta = await api.post("/autenticacao/nova-senha", dados);
  return resposta.data;
}
