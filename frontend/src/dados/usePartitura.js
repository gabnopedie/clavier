import { useEffect, useState } from "react";
import { buscarPartitura } from "@/services/partituraService";

export function usePartitura(id) {
  const [partitura, setPartitura] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setCarregando(true);
    setErro("");
    buscarPartitura(id)
      .then(setPartitura)
      .catch(() => setErro("partitura não encontrada"))
      .finally(() => setCarregando(false));
  }, [id]);

  return { partitura, carregando, erro };
}
