import { useState } from "react";
import { FormProgrammazione } from "../components/FormProgrammazione.jsx";
import { Intestazione } from "../components/Intestazione.jsx";
import { MessaggioErrore } from "../components/MessaggioErrore.jsx";
import { SchedaProgrammazione } from "../components/SchedaProgrammazione.jsx";
import { useProgrammazioni } from "../hooks/useProgrammazioni.js";

export default function Programmazioni() {
  const { data: programmazioni, error, isPending } = useProgrammazioni();
  const [aperta, setAperta] = useState(null);
  const daModificare = programmazioni?.find((p) => p.id === aperta);

  return (
    <>
      <Intestazione
        titolo="Programmazioni"
        descrizione="Scene che partono da sole, all'orario che scegli."
      />

      {aperta === "nuova" || daModificare ? (
        <FormProgrammazione
          key={aperta}
          programmazione={daModificare}
          alTermine={() => setAperta(null)}
        />
      ) : (
        <button
          type="button"
          className="nuova"
          onClick={() => setAperta("nuova")}
        >
          Nuova programmazione
        </button>
      )}

      {isPending && <p>Caricamento…</p>}
      <MessaggioErrore errore={error} />
      {programmazioni?.length === 0 && (
        <p>Non hai ancora programmato nessuna scena.</p>
      )}

      <ul className="griglia">
        {programmazioni?.map((programmazione) => (
          <SchedaProgrammazione
            key={programmazione.id}
            programmazione={programmazione}
            alModifica={() => setAperta(programmazione.id)}
          />
        ))}
      </ul>
    </>
  );
}
