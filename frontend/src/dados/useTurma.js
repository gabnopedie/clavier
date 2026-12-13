import { useCallback, useEffect, useState } from "react";
import { buscarTurma } from "@/services/turmaService";

export function useTurma() {
  const [turma, setTurma] = useState({ codigo: "", alunos: [] });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(() => {
    buscarTurma()
      .then(setTurma)
      .catch(() => setErro("não foi possível carregar a turma"))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(recarregar, [recarregar]);

  return { turma, setTurma, carregando, erro, recarregar };
}
