import { useEffect, useState } from "react";
import { listarAnalises } from "@/services/analiseService";

export function useAnalises() {
  const [analises, setAnalises] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarAnalises()
      .then(setAnalises)
      .catch(() => setErro("não foi possível carregar as análises"))
      .finally(() => setCarregando(false));
  }, []);

  return { analises, carregando, erro };
}
