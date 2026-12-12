import { useEffect, useState } from "react";
import { listarPartituras } from "@/services/partituraService";

export function usePartituras(busca, nivel) {
  const [partituras, setPartituras] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setCarregando(true);
    setErro("");
    listarPartituras({ busca: busca || undefined, nivel: nivel || undefined })
      .then(setPartituras)
      .catch(() => setErro("não foi possível carregar as partituras"))
      .finally(() => setCarregando(false));
  }, [busca, nivel]);

  return { partituras, carregando, erro };
}
