import { createContext, useContext, useEffect, useState } from "react";
import { CHAVE_TOKEN } from "@/services/api";
import { buscarUsuarioAtual } from "@/services/autenticacaoService";
import { consultas } from "@/lib/consultas";

const AutenticacaoContext = createContext(null);

const LIMITE_DE_INATIVIDADE = 10 * 60 * 1000;
const CHAVE_ATIVIDADE = "clavier.ultima-atividade";
const EVENTOS_DE_ATIVIDADE = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", "clavier:atividade"];

function ficouInativo() {
  const ultima = Number(localStorage.getItem(CHAVE_ATIVIDADE) ?? Date.now());
  return Date.now() - ultima > LIMITE_DE_INATIVIDADE;
}

function temTokenValido() {
  if (!localStorage.getItem(CHAVE_TOKEN)) return false;
  if (!ficouInativo()) return true;
  localStorage.removeItem(CHAVE_TOKEN);
  sessionStorage.setItem("clavier.inatividade", "sim");
  return false;
}

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(temTokenValido);

  useEffect(() => {
    if (!localStorage.getItem(CHAVE_TOKEN)) return;
    buscarUsuarioAtual()
      .then(setUsuario)
      .catch(() => localStorage.removeItem(CHAVE_TOKEN))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (!usuario) return;
    let ultimaGravacao = 0;

    function marcarAtividade() {
      if (Date.now() - ultimaGravacao < 5000) return;
      ultimaGravacao = Date.now();
      localStorage.setItem(CHAVE_ATIVIDADE, String(ultimaGravacao));
    }

    function conferir() {
      if (!ficouInativo()) return;
      sessionStorage.setItem("clavier.inatividade", "sim");
      sair();
    }

    marcarAtividade();
    const relogio = setInterval(conferir, 30 * 1000);
    EVENTOS_DE_ATIVIDADE.forEach((evento) => window.addEventListener(evento, marcarAtividade, { passive: true }));
    document.addEventListener("visibilitychange", conferir);
    window.addEventListener("clavier:sessao-expirada", sair);

    return () => {
      clearInterval(relogio);
      EVENTOS_DE_ATIVIDADE.forEach((evento) => window.removeEventListener(evento, marcarAtividade));
      document.removeEventListener("visibilitychange", conferir);
      window.removeEventListener("clavier:sessao-expirada", sair);
    };
  }, [usuario]);

  function iniciarSessao({ token, usuario: novo }) {
    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_ATIVIDADE, String(Date.now()));
    consultas.clear();
    setUsuario(novo);
  }

  function sair() {
    localStorage.removeItem(CHAVE_TOKEN);
    window.caches?.delete("api-partituras");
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
