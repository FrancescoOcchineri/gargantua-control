export const GIORNI = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];

export function descriviGiorni(giorni) {
  if (giorni.length === 0 || giorni.length === 7) return "Ogni giorno";

  const ordinati = GIORNI.filter((giorno) => giorni.includes(giorno));
  const testo = ordinati.join(", ");

  if (testo === "lun, mar, mer, gio, ven") return "Dal lunedì al venerdì";
  if (testo === "sab, dom") return "Nel fine settimana";
  return testo;
}
