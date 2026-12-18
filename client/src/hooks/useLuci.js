import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { comandaLuce, elencoLuci } from "../api/luci.js";

const CHIAVE = ["luci"];

export function useLuci() {
  return useQuery({
    queryKey: CHIAVE,
    queryFn: elencoLuci,
    refetchInterval: 5000,
  });
}

export function useComandaLuce(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (modifiche) => comandaLuce(id, modifiche),
    scope: { id },
    onMutate: () => queryClient.cancelQueries({ queryKey: CHIAVE }),
    onSuccess: (aggiornata) => {
      queryClient.setQueryData(CHIAVE, (luci) =>
        luci?.map((luce) => (luce.id === id ? aggiornata : luce)),
      );
    },
  });
}
