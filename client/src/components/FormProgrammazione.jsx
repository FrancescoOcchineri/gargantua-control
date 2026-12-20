import { useState } from "react";
import { Link } from "react-router";
import { useSalvaProgrammazione } from "../hooks/useProgrammazioni.js";
import { useScene } from "../hooks/useScene.js";
import { descriviGiorni, GIORNI } from "../utils/giorni.js";
import { MessaggioErrore } from "./MessaggioErrore.jsx";

export function FormProgrammazione({ programmazione, alTermine }) {
  const { data: scene, error: erroreScene, isPending } = useScene();
  const salva = useSalvaProgrammazione();

  const [scenaId, setScenaId] = useState(programmazione?.scena.id ?? "");
  const [orario, setOrario] = useState(programmazione?.orario ?? "");
  const [giorni, setGiorni] = useState(programmazione?.giorni ?? []);

  function cambiaGiorno(giorno, scelto) {
    setGiorni((attuali) =>
      scelto ? [...attuali, giorno] : attuali.filter((g) => g !== giorno),
    );
  }

  function gestisciInvio(evento) {
    evento.preventDefault();
    salva.mutate(
      { id: programmazione?.id, scenaId: Number(scenaId), orario, giorni },
      { onSuccess: alTermine },
    );
  }

  if (isPending) return <p>Caricamento…</p>;
  if (scene?.length === 0) {
    return (
      <p className="nuova">
        Prima serve una scena: <Link to="/scene">creane una</Link>.
      </p>
    );
  }

  return (
    <form className="modulo" onSubmit={gestisciInvio}>
      <h2>
        {programmazione ? "Modifica programmazione" : "Nuova programmazione"}
      </h2>
      <MessaggioErrore errore={erroreScene} />

      <label>
        Scena
        <select
          value={scenaId}
          onChange={(e) => setScenaId(e.target.value)}
          required
        >
          <option value="">Scegli una scena</option>
          {scene?.map((scena) => (
            <option key={scena.id} value={scena.id}>
              {scena.nome}
            </option>
          ))}
        </select>
      </label>

      <label>
        Orario
        <input
          type="time"
          value={orario}
          onChange={(e) => setOrario(e.target.value)}
          required
        />
      </label>

      <fieldset>
        <legend>Giorni: {descriviGiorni(giorni)}</legend>
        <div className="giorni">
          {GIORNI.map((giorno) => (
            <label key={giorno} className="giorno">
              <input
                type="checkbox"
                checked={giorni.includes(giorno)}
                onChange={(e) => cambiaGiorno(giorno, e.target.checked)}
              />
              {giorno}
            </label>
          ))}
        </div>
      </fieldset>

      <MessaggioErrore errore={salva.error} />

      <div className="azioni">
        <button type="submit" disabled={salva.isPending}>
          {salva.isPending ? "Salvataggio…" : "Salva"}
        </button>
        <button type="button" onClick={alTermine}>
          Annulla
        </button>
      </div>
    </form>
  );
}
