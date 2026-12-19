import {
  useEliminaProgrammazione,
  useSalvaProgrammazione,
} from "../hooks/useProgrammazioni.js";
import { descriviGiorni } from "../utils/giorni.js";
import { MessaggioErrore } from "./MessaggioErrore.jsx";

const formatoData = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "short",
  timeStyle: "short",
});

export function SchedaProgrammazione({ programmazione, alModifica }) {
  const salva = useSalvaProgrammazione();
  const elimina = useEliminaProgrammazione();

  const { id, orario, giorni, scena, ultimaEsecuzione } = programmazione;
  const attiva = programmazione.attiva === 1;

  function gestisciElimina() {
    if (window.confirm(`Eliminare "${scena.nome}" delle ${orario}?`)) {
      elimina.mutate(id);
    }
  }

  return (
    <li className={attiva ? "scheda" : "scheda spenta"}>
      <div className="scheda-testa">
        <p className="orario">{orario}</p>
        <button
          type="button"
          role="switch"
          className="interruttore"
          aria-checked={attiva}
          aria-label={`${scena.nome} alle ${orario}`}
          disabled={salva.isPending}
          onClick={() => salva.mutate({ id, attiva: attiva ? 0 : 1 })}
        />
      </div>

      <div>
        <h2>{scena.nome}</h2>
        <p className="tenue">{descriviGiorni(giorni)}</p>
        {ultimaEsecuzione && (
          <p className="tenue">
            Ultima volta: {formatoData.format(new Date(ultimaEsecuzione))}
          </p>
        )}
      </div>

      <div className="azioni">
        <button type="button" onClick={alModifica}>
          Modifica
        </button>
        <button
          type="button"
          disabled={elimina.isPending}
          onClick={gestisciElimina}
        >
          Elimina
        </button>
      </div>

      <MessaggioErrore errore={salva.error ?? elimina.error} />
    </li>
  );
}
