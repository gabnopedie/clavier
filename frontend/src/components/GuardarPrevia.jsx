import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAutenticacao } from "@/contexts/AutenticacaoContext";
import { salvarPrevia } from "@/services/previaService";

export function GuardarPrevia() {
  const { usuario } = useAutenticacao();
  const navigate = useNavigate();
  const consultas = useQueryClient();

  useEffect(() => {
    const chave = sessionStorage.getItem("clavier.previa");
    if (!usuario || !chave) return;
    salvarPrevia(chave)
      .then(({ id }) => {
        sessionStorage.removeItem("clavier.previa");
        consultas.invalidateQueries({ queryKey: ["analises"] });
        navigate(`/analises/${id}`, { replace: true });
      })
      .catch(() => sessionStorage.removeItem("clavier.previa"));
  }, [usuario, navigate, consultas]);

  return null;
}
