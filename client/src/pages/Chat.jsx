import { useRef, useState } from "react";
import { Intestazione } from "../components/Intestazione.jsx";
import { Messaggio } from "../components/Messaggio.jsx";
import { MessaggioErrore } from "../components/MessaggioErrore.jsx";
import {
  useCronologia,
  useInviaMessaggio,
  useSvuotaCronologia,
} from "../hooks/useChat.js";

export default function Chat() {
  const cronologia = useCronologia();
  const invia = useInviaMessaggio();
  const svuota = useSvuotaCronologia();

  const [testo, setTesto] = useState("");
  const conversazione = useRef(null);

  const messaggi = cronologia.data;

  function gestisciInvio(evento) {
    evento.preventDefault();
    const daInviare = testo.trim();

    setTesto("");
    conversazione.current.scrollTop = 0;
    invia.mutate(daInviare, {
      onError: () => setTesto((attuale) => attuale || daInviare),
    });
  }

  function gestisciSvuota() {
    if (window.confirm("Eliminare tutta la conversazione?")) {
      svuota.mutate();
    }
  }

  return (
    <>
      <Intestazione titolo="Chat" descrizione="Parla con TARS." />

      <div className="conversazione" role="log" ref={conversazione}>
        <div>
          {cronologia.hasNextPage && (
            <button
              type="button"
              disabled={cronologia.isFetchingNextPage}
              onClick={() => cronologia.fetchNextPage()}
            >
              {cronologia.isFetchingNextPage
                ? "Caricamento…"
                : "Messaggi precedenti"}
            </button>
          )}

          {cronologia.isPending && <p>Caricamento…</p>}
          {messaggi?.length === 0 && !invia.isPending && (
            <p className="tenue">Nessun messaggio. Prova con un saluto.</p>
          )}

          <ul className="messaggi">
            {messaggi?.map((messaggio) => (
              <Messaggio key={messaggio.id} {...messaggio} />
            ))}
            {invia.isPending && (
              <>
                <Messaggio autore="utente" testo={invia.variables} />
                <Messaggio autore="tars" testo="…" />
              </>
            )}
          </ul>
        </div>
      </div>

      <MessaggioErrore
        errore={cronologia.error ?? invia.error ?? svuota.error}
      />

      <form className="invio" onSubmit={gestisciInvio}>
        <input
          aria-label="Messaggio per TARS"
          placeholder="Scrivi a TARS"
          autoComplete="off"
          maxLength={500}
          value={testo}
          onChange={(e) => setTesto(e.target.value)}
        />
        <button type="submit" disabled={invia.isPending || !testo.trim()}>
          Invia
        </button>
      </form>

      {messaggi?.length > 0 && (
        <button
          type="button"
          disabled={svuota.isPending || invia.isPending}
          onClick={gestisciSvuota}
        >
          Svuota conversazione
        </button>
      )}
    </>
  );
}
