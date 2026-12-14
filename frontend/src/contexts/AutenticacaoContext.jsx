import { createContext, useContext, useEffect, useState } from "react";
import { CHAVE_TOKEN } from "@/services/api";
import { buscarUsuarioAtual } from "@/services/autenticacaoService";
import { consultas } from "@/lib/consultas";

const AutenticacaoContext = createContext(null);

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(() => Boolean(localStorage.getItem(CHAVE_TOKEN)));

  useEffect(() => {
    if (!localStorage.getItem(CHAVE_TOKEN)) return;
    buscarUsuarioAtual()
      .then(setUsuario)
      .catch(() => localStorage.removeItem(CHAVE_TOKEN))
      .finally(() => setCarregando(false));
  }, []);

  function iniciarSessao({ token, usuario: novo }) {
    localStorage.setItem(CHAVE_TOKEN, token);
    consultas.clear();
    setUsuario(novo);
  }

  function sair() {
    localStorage.removeItem(CHAVE_TOKEN);
    consultas.clear();
    setUsuario(null);
  }

  return (
    <AutenticacaoContext.Provider value={{ usuario, carregando, iniciarSessao, atualizarUsuario: setUsuario, sair }}>
      {children}
    </AutenticacaoContext.Provider>
  );
}

export function useAutenticacao() {
  return useContext(AutenticacaoContext);
}
