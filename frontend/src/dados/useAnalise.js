import { useEffect, useState } from "react";
import { buscarAnalise } from "@/services/analiseService";

export function useAnalise(id) {
  const [analise, setAnalise] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setCarregando(true);
    setErro("");
    buscarAnalise(id)
      .then(setAnalise)
      .catch(() => setErro("análise não encontrada"))
      .finally(() => setCarregando(false));
  }, [id]);

  return { analise, setAnalise, carregando, erro };
}
