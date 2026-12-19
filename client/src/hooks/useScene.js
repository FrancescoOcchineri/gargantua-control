import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as sceneApi from "../api/scene.js";

const CHIAVE = ["scene"];

export function useScene() {
  return useQuery({ queryKey: CHIAVE, queryFn: sceneApi.elencoScene });
}

export function useCreaScena() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sceneApi.creaScena,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CHIAVE }),
  });
}

export function useEliminaScena() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sceneApi.eliminaScena,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHIAVE });
      queryClient.invalidateQueries({ queryKey: ["programmazioni"] });
    },
  });
}

export function useAttivaScena() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: sceneApi.attivaScena,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["luci"] }),
  });
}
