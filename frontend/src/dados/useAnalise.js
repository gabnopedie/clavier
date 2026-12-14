import { useQuery, useQueryClient } from "@tanstack/react-query";
import { buscarAnalise } from "@/services/analiseService";

export function useAnalise(id) {
  const cliente = useQueryClient();
  const chave = ["analise", id];
  const { data, isLoading, isError } = useQuery({ queryKey: chave, queryFn: () => buscarAnalise(id), retry: false });

  return {
    analise: data ?? null,
    setAnalise: (nova) => {
      cliente.setQueryData(chave, nova);
      cliente.invalidateQueries({ queryKey: ["analises"] });
    },
    carregando: isLoading,
    erro: isError ? "análise não encontrada" : "",
  };
}
