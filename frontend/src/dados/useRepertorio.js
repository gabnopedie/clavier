import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listarRepertorio } from "@/services/repertorioService";

const CHAVE = ["repertorio"];

export function useRepertorio() {
  const cliente = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: CHAVE, queryFn: listarRepertorio });

  return {
    repertorio: data ?? [],
    setRepertorio: (novo) => cliente.setQueryData(CHAVE, novo),
    carregando: isLoading,
    erro: isError ? "não foi possível carregar o repertório" : "",
    recarregar: refetch,
  };
}
