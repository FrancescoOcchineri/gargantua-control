import { useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext.js";
import { FiltriAttivita } from "../components/FiltriAttivita.jsx";
import { Intestazione } from "../components/Intestazione.jsx";
import { MessaggioErrore } from "../components/MessaggioErrore.jsx";
import { RigaAttivita } from "../components/RigaAttivita.jsx";
import { useAttivita, useSvuotaAttivita } from "../hooks/useAttivita.js";

export default function Attivita() {
  const { utente } = useAuth();
  const [parametri, setParametri] = useSearchParams();

  const origine = parametri.get("origine") ?? "";
  const esito = parametri.get("esito") ?? "";

  const registro = useAttivita({ origine, esito });
  const svuota = useSvuotaAttivita();

  const attivita = registro.data;

  function cambiaFiltro(nome, valore) {
    const nuovi = new URLSearchParams(parametri);
    if (valore) nuovi.set(nome, valore);
    else nuovi.delete(nome);
    setParametri(nuovi, { replace: true });
  }

  function gestisciSvuota() {
    if (window.confirm("Eliminare tutto il registro, per tutti gli utenti?")) {
      svuota.mutate();
    }
  }

  return (
    <>
      <Intestazione
        titolo="Attività"
        descrizione="Tutto quello che è successo in casa."
      />

      <FiltriAttivita origine={origine} esito={esito} alCambio={cambiaFiltro} />

      {registro.isPending && <p>Caricamento…</p>}
      <MessaggioErrore errore={registro.error ?? svuota.error} />
      {attivita?.length === 0 && (
        <p className="tenue">
          {origine || esito
            ? "Nessuna attività con questi filtri."
            : "Il registro è vuoto."}
        </p>
      )}

      <ul
        className={registro.isPlaceholderData ? "registro vecchio" : "registro"}
      >
        {attivita?.map((voce) => (
          <RigaAttivita key={voce.id} attivita={voce} />
        ))}
      </ul>

      <div className="azioni">
        {registro.hasNextPage && (
          <button
            type="button"
            disabled={registro.isFetchingNextPage}
            onClick={() => registro.fetchNextPage()}
          >
            {registro.isFetchingNextPage ? "Caricamento…" : "Mostra altre"}
          </button>
        )}
        {utente.ruolo === "admin" && attivita?.length > 0 && (
          <button
            type="button"
            disabled={svuota.isPending}
            onClick={gestisciSvuota}
          >
            Svuota registro
          </button>
        )}
      </div>
    </>
  );
}
