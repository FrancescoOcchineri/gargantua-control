import { useEffect, useState } from "react";
import * as authApi from "../api/auth.js";
import { quandoSessioneScade } from "../api/client.js";
import { AuthContext } from "./AuthContext.js";
import { cancellaToken, leggiToken, salvaToken } from "./token.js";
import { queryClient } from "../api/queryClient.js";

export function AuthProvider({ children }) {
  const [utente, setUtente] = useState(null);
  const [errore, setErrore] = useState(null);
  const [caricamento, setCaricamento] = useState(() => leggiToken() !== null);

  async function accedi(username, password) {
    const risultato = await authApi.accedi(username, password);
    salvaToken(risultato.token);
    setErrore(null);
    setUtente(risultato.utente);
  }

  function esci() {
    cancellaToken();
    queryClient.clear();
    setUtente(null);
  }

  useEffect(() => {
    quandoSessioneScade(() => {
      cancellaToken();
      queryClient.clear();
      setUtente(null);
    });

    if (leggiToken() === null) return;

    authApi
      .utenteCorrente()
      .then(setUtente)
      .catch((e) => {
        if (e.stato !== 401) setErrore(e.message);
      })
      .finally(() => setCaricamento(false));
  }, []);

  return (
    <AuthContext value={{ utente, caricamento, errore, accedi, esci }}>
      {children}
    </AuthContext>
  );
}
