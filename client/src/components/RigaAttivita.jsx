import { formattaData } from "../utils/date.js";
import { ORIGINI } from "../utils/origini.js";

export function RigaAttivita({ attivita }) {
  const { descrizione, origine, esito, utente, createdAt } = attivita;

  return (
    <li>
      <p>
        {esito === "errore" && <span className="errore">Errore: </span>}
        {descrizione}
      </p>
      <p className="tenue">
        <time dateTime={createdAt}>{formattaData(createdAt)}</time>
        {` · ${ORIGINI[origine] ?? origine}`}
        {utente && ` · ${utente.username}`}
      </p>
    </li>
  );
}
