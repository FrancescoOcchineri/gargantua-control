import { leggiToken } from "../auth/token.js";

export class ErroreApi extends Error {
  constructor(stato, messaggio, dettagli = []) {
    super(messaggio);
    this.name = "ErroreApi";
    this.stato = stato;
    this.dettagli = dettagli;
  }
}

let alScadere = () => {};
export function quandoSessioneScade(funzione) {
  alScadere = funzione;
}

function stringaQuery(query = {}) {
  const presenti = Object.entries(query).filter(
    ([, valore]) => valore !== undefined && valore !== null && valore !== "",
  );
  return presenti.length > 0 ? `?${new URLSearchParams(presenti)}` : "";
}

async function richiesta(metodo, percorso, { corpo, query } = {}) {
  const headers = {};

  const token = leggiToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (corpo !== undefined) headers["Content-Type"] = "application/json";

  let risposta;
  try {
    risposta = await fetch(`/api${percorso}${stringaQuery(query)}`, {
      method: metodo,
      headers,
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
  } catch {
    throw new ErroreApi(0, "Server non raggiungibile");
  }

  if (risposta.status === 204) return null;

  const dati = await risposta.json().catch(() => null);

  if (!risposta.ok) {
    if (risposta.status === 401 && token) alScadere();
    throw new ErroreApi(
      risposta.status,
      dati?.errore ?? `Errore del server (${risposta.status})`,
      dati?.dettagli,
    );
  }

  return dati;
}

export const api = {
  get: (percorso, query) => richiesta("GET", percorso, { query }),
  post: (percorso, corpo) => richiesta("POST", percorso, { corpo }),
  patch: (percorso, corpo) => richiesta("PATCH", percorso, { corpo }),
  delete: (percorso) => richiesta("DELETE", percorso),
};
