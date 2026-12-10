const stato = document.getElementById("stato");
const testo = document.getElementById("testo-stato");
let ultimaLettura = null;
const dueCifre = (n) => String(n).padStart(2, "0");

// 93784 secondi = "1g 02h 03m 04s"
function durata(secondi) {
  const giorni = Math.floor(secondi / 86400);
  const ore = Math.floor((secondi % 86400) / 3600);
  const minuti = Math.floor((secondi % 3600) / 60);
  const resto = secondi % 60;

  const orario = `${dueCifre(minuti)}m ${dueCifre(resto)}s`;
  if (giorni > 0) return `${giorni}g ${dueCifre(ore)}h ${orario}`;
  if (ore > 0) return `${ore}h ${orario}`;
  return orario;
}

// Ogni secondo: uptime ricevuto + secondi passati da quando e' arrivato.
function mostra() {
  if (ultimaLettura === null) return;

  const trascorsi = Math.floor((Date.now() - ultimaLettura.ricevutoIl) / 1000);
  testo.textContent = `Online · attivo da ${durata(ultimaLettura.uptime + trascorsi)}`;
}

// Ogni 10 secondi: chiede al server lo stato vero.
async function aggiorna() {
  try {
    const risposta = await fetch("/api/health");
    if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`);

    const dati = await risposta.json();
    ultimaLettura = { uptime: dati.uptimeSecondi, ricevutoIl: Date.now() };
    stato.dataset.esito = "ok";
    mostra();
  } catch {
    ultimaLettura = null;
    stato.dataset.esito = "errore";
    testo.textContent = "Offline";
  }
}

aggiorna();
setInterval(aggiorna, 10_000);
setInterval(mostra, 1_000);
