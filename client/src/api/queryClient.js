import { QueryClient } from "@tanstack/react-query";

function riprova(tentativi, errore) {
  const temporaneo = errore.stato === 0 || errore.stato >= 500;
  return temporaneo && tentativi < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: riprova },
  },
});
