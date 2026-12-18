export function daLuce(luce) {
  let tinta = "nessuna";
  if (luce.colore) tinta = "colore";
  else if (luce.kelvin) tinta = "bianco";

  return {
    accesa: luce.accesa,
    luminosita: luce.luminosita || 100,
    tinta,
    colore: luce.colore ?? "#ffffff",
    kelvin: luce.kelvin ?? 4000,
  };
}

export function inRichiesta(luce, valori) {
  const base = { entityId: luce.id, accesa: valori.accesa };
  if (valori.accesa === 0) return base;

  if (luce.supporta.luminosita) base.luminosita = valori.luminosita;
  if (valori.tinta === "colore") base.colore = valori.colore;
  if (valori.tinta === "bianco") base.kelvin = valori.kelvin;
  return base;
}
