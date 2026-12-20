import { ORIGINI } from "../utils/origini.js";

export function FiltriAttivita({ origine, esito, alCambio }) {
  return (
    <div className="filtri">
      <label>
        Origine
        <select
          value={origine}
          onChange={(e) => alCambio("origine", e.target.value)}
        >
          <option value="">Tutte</option>
          {Object.entries(ORIGINI).map(([valore, nome]) => (
            <option key={valore} value={valore}>
              {nome}
            </option>
          ))}
        </select>
      </label>

      <label>
        Esito
        <select
          value={esito}
          onChange={(e) => alCambio("esito", e.target.value)}
        >
          <option value="">Tutti</option>
          <option value="ok">Riusciti</option>
          <option value="errore">Con errori</option>
        </select>
      </label>
    </div>
  );
}
