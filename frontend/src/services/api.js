import axios from "axios";

// endereço da API num lugar só; no celular, troque pelo IP do computador no .env
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
});
