import { useQuery } from "@tanstack/react-query";
import { listarAnalises } from "@/services/analiseService";

export function useAnalises() {
  const { data, isLoading, isError } = useQuery({ queryKey: ["analises"], queryFn: listarAnalises });

  return { analises: data ?? [], carregando: isLoading, erro: isError ? "não foi possível carregar as análises" : "" };
}
