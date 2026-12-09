import * as programmazioneService from "../services/programmazione.service.js";

const INTERVALLO_MS = 30_000;

export function avviaProgrammatore() {
  let inCorso = false;

  async function controlla() {
    if (inCorso) return;
    inCorso = true;
    try {
      await programmazioneService.eseguiDovute();
    } catch (errore) {
      console.error("[programmatore] controllo fallito:", errore);
    } finally {
      inCorso = false;
    }
  }

  controlla();
  const timer = setInterval(controlla, INTERVALLO_MS);
  console.log("[programmatore] avviato");

  return function ferma() {
    clearInterval(timer);
    console.log("[programmatore] fermato");
  };
}
