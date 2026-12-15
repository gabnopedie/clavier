import axios from "axios";

export const CHAVE_TOKEN = "clavier.token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(CHAVE_TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    if (erro.response?.status === 401 && localStorage.getItem(CHAVE_TOKEN)) {
      window.dispatchEvent(new Event("clavier:sessao-expirada"));
    }
    return Promise.reject(erro);
  },
);

export function mensagemDeErro(erro, padrao = "algo deu errado. tente de novo.") {
  return erro.response?.data?.error ?? padrao;
}
