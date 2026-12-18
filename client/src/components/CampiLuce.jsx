export function CampiLuce({ luce, valori, alCambio, alSeleziona }) {
  const cambia = (modifica) => alCambio({ ...valori, ...modifica });
  const { luminosita, bianco, colore } = luce.supporta;

  return (
    <li className="scheda">
      <label className="spunta">
        <input
          type="checkbox"
          checked={valori !== null}
          onChange={(e) => alSeleziona(e.target.checked)}
        />
        {luce.nome}
      </label>

      {valori && (
        <label>
          Stato
          <select
            value={valori.accesa}
            onChange={(e) => cambia({ accesa: Number(e.target.value) })}
          >
            <option value={1}>Accesa</option>
            <option value={0}>Spenta</option>
          </select>
        </label>
      )}

      {valori?.accesa === 1 && (
        <>
          {luminosita === 1 && (
            <label>
              Luminosità: {valori.luminosita}%
              <input
                type="range"
                min="1"
                max="100"
                value={valori.luminosita}
                onChange={(e) => cambia({ luminosita: Number(e.target.value) })}
              />
            </label>
          )}

          {(bianco === 1 || colore === 1) && (
            <label>
              Tinta
              <select
                value={valori.tinta}
                onChange={(e) => cambia({ tinta: e.target.value })}
              >
                <option value="nessuna">Lascia com&apos;è</option>
                {bianco === 1 && <option value="bianco">Bianco</option>}
                {colore === 1 && <option value="colore">Colore</option>}
              </select>
            </label>
          )}

          {valori.tinta === "bianco" && (
            <label>
              Caldo → freddo: {valori.kelvin} K
              <input
                type="range"
                min="2000"
                max="6500"
                step="100"
                value={valori.kelvin}
                onChange={(e) => cambia({ kelvin: Number(e.target.value) })}
              />
            </label>
          )}

          {valori.tinta === "colore" && (
            <label>
              Colore
              <input
                type="color"
                value={valori.colore}
                onChange={(e) => cambia({ colore: e.target.value })}
              />
            </label>
          )}
        </>
      )}
    </li>
  );
}
