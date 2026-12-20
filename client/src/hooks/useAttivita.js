import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import * as attivitaApi from "../api/attivita.js";

const CHIAVE = ["attivita"];

export function useAttivita(filtri) {
  return useInfiniteQuery({
    queryKey: [...CHIAVE, filtri],
    queryFn: ({ pageParam }) =>
      attivitaApi.elencoAttivita({ ...filtri, prima: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: (pagina) =>
      pagina.altri ? pagina.attivita.at(-1).id : undefined,
    select: (dati) => dati.pages.flatMap((pagina) => pagina.attivita),
    placeholderData: keepPreviousData,
  });
}

export function useSvuotaAttivita() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: attivitaApi.svuotaAttivita,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHIAVE }),
  });
}
