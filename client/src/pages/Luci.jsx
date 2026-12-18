import { Intestazione } from "../components/Intestazione.jsx";
import { SchedaLuce } from "../components/SchedaLuce.jsx";
import { useLuci } from "../hooks/useLuci.js";

export default function Luci() {
  const { data: luci, error, isPending } = useLuci();

  return (
    <>
      <Intestazione
        titolo="Luci"
        descrizione="Accendi, spegni e regola le luci di casa."
      />

      {isPending && <p>Caricamento…</p>}

      {error && (
        <p className="errore" role="alert">
          {error.message}
        </p>
      )}

      {luci?.length === 0 && <p>Nessuna luce trovata in Home Assistant.</p>}

      <ul className="griglia">
        {luci?.map((luce) => (
          <SchedaLuce key={luce.id} luce={luce} />
        ))}
      </ul>
    </>
  );
}
