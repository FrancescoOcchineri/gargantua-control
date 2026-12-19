import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as programmazioniApi from "../api/programmazioni.js";

const CHIAVE = ["programmazioni"];

export function useProgrammazioni() {
  return useQuery({
    queryKey: CHIAVE,
    queryFn: programmazioniApi.elencoProgrammazioni,
    refetchInterval: 30_000,
  });
}

export function useSalvaProgrammazione() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...dati }) =>
      id
        ? programmazioniApi.modificaProgrammazione(id, dati)
        : programmazioniApi.creaProgrammazione(dati),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHIAVE }),
  });
}

export function useEliminaProgrammazione() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: programmazioniApi.eliminaProgrammazione,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHIAVE }),
  });
}
