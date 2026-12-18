import { useComandaLuce } from "../hooks/useLuci.js";
import { CampoRitardato } from "./CampoRitardato.jsx";

export function SchedaLuce({ luce }) {
  const comando = useComandaLuce(luce.id);
  const accesa = luce.accesa === 1;
  const raggiungibile = luce.raggiungibile === 1;
  const invia = (modifiche) => comando.mutateAsync(modifiche).catch(() => {});

  return (
    <li className="scheda">
      <div className="scheda-testa">
        <h2>{luce.nome}</h2>
        <button
          type="button"
          role="switch"
          className="interruttore"
          aria-checked={accesa}
          aria-label={luce.nome}
          disabled={!raggiungibile || comando.isPending}
          onClick={() => invia({ accesa: accesa ? 0 : 1 })}
        />
      </div>

      {!raggiungibile && <p className="tenue">Non raggiungibile</p>}

      {accesa && luce.supporta.luminosita === 1 && (
        <label>
          Luminosità
          <CampoRitardato
            type="range"
            min="1"
            max="100"
            valore={luce.luminosita}
            alCambio={(v) => invia({ luminosita: Number(v) })}
          />
        </label>
      )}

      {accesa && luce.supporta.bianco === 1 && (
        <label>
          Bianco: caldo → freddo
          <CampoRitardato
            type="range"
            min="2000"
            max="6500"
            step="100"
            valore={luce.kelvin ?? 4000}
            alCambio={(v) => invia({ kelvin: Number(v) })}
          />
        </label>
      )}

      {accesa && luce.supporta.colore === 1 && (
        <label>
          Colore
          <CampoRitardato
            type="color"
            valore={luce.colore ?? "#ffffff"}
            alCambio={(v) => invia({ colore: v })}
          />
        </label>
      )}

      {comando.error && (
        <p className="errore" role="alert">
          {comando.error.message}
        </p>
      )}
    </li>
  );
}
