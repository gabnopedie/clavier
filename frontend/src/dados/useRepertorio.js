import { useCallback, useEffect, useState } from "react";
import { listarRepertorio } from "@/services/repertorioService";

export function useRepertorio() {
  const [repertorio, setRepertorio] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const recarregar = useCallback(() => {
    listarRepertorio()
      .then(setRepertorio)
      .catch(() => setErro("não foi possível carregar o repertório"))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(recarregar, [recarregar]);

  return { repertorio, setRepertorio, carregando, erro, recarregar };
}
