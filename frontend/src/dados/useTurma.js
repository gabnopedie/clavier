import { useQuery, useQueryClient } from "@tanstack/react-query";
import { buscarTurma } from "@/services/turmaService";

const CHAVE = ["turma"];

export function useTurma() {
  const cliente = useQueryClient();
  const { data, isLoading, isError, refetch } = useQuery({ queryKey: CHAVE, queryFn: buscarTurma });

  return {
    turma: data ?? { codigo: "", alunos: [] },
    setTurma: (nova) => cliente.setQueryData(CHAVE, nova),
    carregando: isLoading,
    erro: isError ? "não foi possível carregar a turma" : "",
    recarregar: refetch,
  };
}
