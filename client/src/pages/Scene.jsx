import { useState } from "react";
import { FormScena } from "../components/FormScena.jsx";
import { Intestazione } from "../components/Intestazione.jsx";
import { MessaggioErrore } from "../components/MessaggioErrore.jsx";
import { SchedaScena } from "../components/SchedaScena.jsx";
import { useScene } from "../hooks/useScene.js";

export default function Scene() {
  const { data: scene, error, isPending } = useScene();
  const [inCreazione, setInCreazione] = useState(false);

  return (
    <>
      <Intestazione
        titolo="Scene"
        descrizione="Più luci insieme, con un solo comando."
      />

      {inCreazione ? (
        <FormScena alTermine={() => setInCreazione(false)} />
      ) : (
        <button
          type="button"
          className="nuova"
          onClick={() => setInCreazione(true)}
        >
          Nuova scena
        </button>
      )}

      {isPending && <p>Caricamento…</p>}
      <MessaggioErrore errore={error} />
      {scene?.length === 0 && <p>Non hai ancora creato nessuna scena.</p>}

      <ul className="griglia">
        {scene?.map((scena) => (
          <SchedaScena key={scena.id} scena={scena} />
        ))}
      </ul>
    </>
  );
}
