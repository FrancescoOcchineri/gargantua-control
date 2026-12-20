import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import * as chatApi from "../api/chat.js";

const CHIAVE = ["chat"];

export function useCronologia() {
  return useInfiniteQuery({
    queryKey: CHIAVE,
    queryFn: ({ pageParam }) => chatApi.leggiCronologia(pageParam),
    initialPageParam: undefined,
    getNextPageParam: (pagina) =>
      pagina.altri ? pagina.messaggi.at(-1).id : undefined,
    select: (dati) => dati.pages.flatMap((pagina) => pagina.messaggi).reverse(),
  });
}

export function useInviaMessaggio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: chatApi.inviaMessaggio,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["luci"] });
      return queryClient.invalidateQueries({ queryKey: CHIAVE });
    },
  });
}

export function useSvuotaCronologia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: chatApi.svuotaCronologia,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHIAVE }),
  });
}
