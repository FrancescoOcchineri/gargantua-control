import { useState } from "react";
import { useLuci } from "../hooks/useLuci.js";
import { useCreaScena } from "../hooks/useScene.js";
import { daLuce, inRichiesta } from "../utils/impostazioni.js";
import { CampiLuce } from "./CampiLuce.jsx";
import { MessaggioErrore } from "./MessaggioErrore.jsx";

export function FormScena({ alTermine }) {
  const { data: luci, error: erroreLuci, isPending } = useLuci();
  const crea = useCreaScena();

  const [nome, setNome] = useState("");
  const [descrizione, setDescrizione] = useState("");
  const [scelte, setScelte] = useState({});

  function seleziona(luce, inclusa) {
    setScelte((attuali) => {
      if (inclusa) return { ...attuali, [luce.id]: daLuce(luce) };
      const { [luce.id]: _tolta, ...altre } = attuali;
      return altre;
    });
  }

  function gestisciInvio(evento) {
    evento.preventDefault();
    crea.mutate(
      {
        nome,
        descrizione: descrizione || null,
        luci: luci
          .filter((luce) => scelte[luce.id])
          .map((luce) => inRichiesta(luce, scelte[luce.id])),
      },
      { onSuccess: alTermine },
    );
  }

  const nessunaLuce = Object.keys(scelte).length === 0;

  return (
    <form className="modulo" onSubmit={gestisciInvio}>
      <h2>Nuova scena</h2>

      <label>
        Nome
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={50}
          autoFocus
          required
        />
      </label>

      <label>
        Descrizione (facoltativa)
        <input
          value={descrizione}
          onChange={(e) => setDescrizione(e.target.value)}
          maxLength={200}
        />
      </label>

      <fieldset>
        <legend>Luci della scena</legend>
        {isPending && <p>Caricamento…</p>}
        <MessaggioErrore errore={erroreLuci} />

        <ul className="griglia">
          {luci?.map((luce) => (
            <CampiLuce
              key={luce.id}
              luce={luce}
              valori={scelte[luce.id] ?? null}
              alSeleziona={(inclusa) => seleziona(luce, inclusa)}
              alCambio={(valori) =>
                setScelte((attuali) => ({ ...attuali, [luce.id]: valori }))
              }
            />
          ))}
        </ul>
      </fieldset>

      <MessaggioErrore errore={crea.error} />

      <div className="azioni">
        <button type="submit" disabled={nessunaLuce || crea.isPending}>
          {crea.isPending ? "Salvataggio…" : "Salva"}
        </button>
        <button type="button" onClick={alTermine}>
          Annulla
        </button>
      </div>
    </form>
  );
}
