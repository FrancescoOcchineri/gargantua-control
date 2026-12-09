import { env } from "../config/env.js";
import { ErroreApp } from "../errors/errore-app.js";

async function richiesta(percorso, { metodo = "GET", body } = {}) {
  let risposta;
  try {
    risposta = await fetch(`${env.HA_URL}${percorso}`, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${env.HA_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(env.HA_TIMEOUT_MS),
    });
  } catch (errore) {
    if (errore.name === "TimeoutError") {
      throw new ErroreApp(504, "Home Assistant non ha risposto in tempo");
    }
    throw new ErroreApp(502, "Home Assistant non è raggiungibile");
  }

  if (risposta.status === 404) {
    return null;
  }

  if (!risposta.ok) {
    console.error(
      `Home Assistant ha risposto ${risposta.status} su ${metodo} ${percorso}`,
    );
    throw new ErroreApp(502, "Home Assistant ha risposto con un errore");
  }

  return risposta.json();
}

export function leggiStati() {
  return richiesta("/api/states");
}

export function leggiStato(entityId) {
  return richiesta(`/api/states/${encodeURIComponent(entityId)}`);
}

export function chiamaServizio(dominio, servizio, dati) {
  return richiesta(`/api/services/${dominio}/${servizio}`, {
    metodo: "POST",
    body: dati,
  });
}
