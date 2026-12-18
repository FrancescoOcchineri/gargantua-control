import { useAttivaScena, useEliminaScena } from "../hooks/useScene.js";
import { MessaggioErrore } from "./MessaggioErrore.jsx";

export function SchedaScena({ scena }) {
  const attiva = useAttivaScena();
  const elimina = useEliminaScena();

  const fallite = attiva.data?.risultati.filter((r) => r.esito === "errore");

  function gestisciElimina() {
    const messaggio = `Eliminare la scena "${scena.nome}"? Verranno eliminate anche le sue programmazioni.`;
    if (window.confirm(messaggio)) elimina.mutate(scena.id);
  }

  return (
    <li className="scheda">
      <div>
        <h2>{scena.nome}</h2>
        {scena.descrizione && <p>{scena.descrizione}</p>}
        <p className="tenue">
          {scena.numeroLuci} {scena.numeroLuci === 1 ? "luce" : "luci"}
        </p>
      </div>

      <div className="azioni">
        <button
          type="button"
          className="primario"
          disabled={attiva.isPending}
          onClick={() => attiva.mutate(scena.id)}
        >
          {attiva.isPending ? "Attivazione…" : "Attiva"}
        </button>
        <button
          type="button"
          disabled={elimina.isPending}
          onClick={gestisciElimina}
        >
          Elimina
        </button>
      </div>

      {fallite?.length === 0 && <p role="status">Scena attivata</p>}
      {fallite?.length > 0 && (
        <div className="errore" role="alert">
          <p>Attivata solo in parte:</p>
          <ul>
            {fallite.map((r) => (
              <li key={r.entityId}>{r.errore}</li>
            ))}
          </ul>
        </div>
      )}
      <MessaggioErrore errore={attiva.error ?? elimina.error} />
    </li>
  );
}
