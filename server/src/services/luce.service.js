import * as ha from "./ha.service.js";
import { ErroreApp } from "../errors/errore-app.js";
import { registra } from "./attivita.service.js";

function rgbInHex([r, g, b]) {
  return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
}

function hexInRgb(hex) {
  return [1, 3, 5].map((inizio) => parseInt(hex.slice(inizio, inizio + 2), 16));
}

function capacita(stato) {
  const modi = stato.attributes.supported_color_modes ?? [];
  return {
    luminosita: modi.some((modo) => modo !== "onoff") ? 1 : 0,
    colore: modi.some((modo) =>
      ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(modo),
    )
      ? 1
      : 0,
    bianco: modi.includes("color_temp") ? 1 : 0,
  };
}

function inFormato(stato) {
  const a = stato.attributes;
  const accesa = stato.state === "on";
  const inBianco = a.color_mode === "color_temp";

  return {
    id: stato.entity_id,
    nome: a.friendly_name ?? stato.entity_id,
    raggiungibile: stato.state === "unavailable" ? 0 : 1,
    accesa: accesa ? 1 : 0,
    luminosita:
      accesa && a.brightness != null
        ? Math.round((a.brightness * 100) / 255)
        : 0,
    colore: accesa && !inBianco && a.rgb_color ? rgbInHex(a.rgb_color) : null,
    kelvin: accesa && inBianco ? a.color_temp_kelvin : null,
    supporta: capacita(stato),
  };
}

async function statoLuce(id) {
  if (!id.startsWith("light.")) {
    throw new ErroreApp(404, "Luce non trovata");
  }
  const stato = await ha.leggiStato(id);
  if (!stato) {
    throw new ErroreApp(404, "Luce non trovata");
  }
  return stato;
}

function descrivi(nome, modifiche) {
  if (modifiche.accesa === 0) {
    return `${nome} spenta`;
  }

  const parti = [];
  if (modifiche.colore !== undefined) parti.push(`colore ${modifiche.colore}`);
  if (modifiche.kelvin !== undefined)
    parti.push(`bianco ${modifiche.kelvin} K`);
  if (modifiche.luminosita !== undefined)
    parti.push(`al ${modifiche.luminosita}%`);

  return parti.length > 0 ? `${nome} ${parti.join(" ")}` : `${nome} accesa`;
}

async function eseguiComando(id, modifiche) {
  const stato = await statoLuce(id);
  const luce = inFormato(stato);

  if (!luce.raggiungibile) {
    throw new ErroreApp(409, `${luce.nome} non è raggiungibile`);
  }

  let risultato;

  if (modifiche.accesa === 0) {
    risultato = await ha.chiamaServizio("light", "turn_off", { entity_id: id });
  } else {
    const dati = { entity_id: id };

    if (modifiche.luminosita !== undefined) {
      if (!luce.supporta.luminosita)
        throw new ErroreApp(422, `${luce.nome} non regola la luminosità`);
      dati.brightness_pct = modifiche.luminosita;
    }

    if (modifiche.colore !== undefined) {
      if (!luce.supporta.colore)
        throw new ErroreApp(422, `${luce.nome} non cambia colore`);
      dati.rgb_color = hexInRgb(modifiche.colore);
    }

    if (modifiche.kelvin !== undefined) {
      if (!luce.supporta.bianco)
        throw new ErroreApp(422, `${luce.nome} non regola il bianco`);
      const minimo = stato.attributes.min_color_temp_kelvin ?? modifiche.kelvin;
      const massimo =
        stato.attributes.max_color_temp_kelvin ?? modifiche.kelvin;
      dati.color_temp_kelvin = Math.min(
        massimo,
        Math.max(minimo, modifiche.kelvin),
      );
    }

    risultato = await ha.chiamaServizio("light", "turn_on", dati);
  }

  const aggiornato =
    risultato?.find((s) => s.entity_id === id) ?? (await statoLuce(id));
  return inFormato(aggiornato);
}

export async function elencoLuci() {
  const stati = await ha.leggiStati();
  return stati
    .filter((stato) => stato.entity_id.startsWith("light."))
    .map(inFormato)
    .sort((a, b) => a.nome.localeCompare(b.nome));
}

export async function leggiLuce(id) {
  return inFormato(await statoLuce(id));
}

export async function comandaLuce(id, modifiche, contesto) {
  try {
    const luce = await eseguiComando(id, modifiche);
    if (contesto) {
      await registra({
        ...contesto,
        descrizione: descrivi(luce.nome, modifiche),
        entityId: id,
      });
    }
    return luce;
  } catch (errore) {
    if (contesto) {
      const motivo =
        errore instanceof ErroreApp ? errore.message : "errore imprevisto";
      await registra({
        ...contesto,
        descrizione: `${descrivi(id, modifiche)} non riuscito: ${motivo}`,
        entityId: id,
        esito: "errore",
      });
    }
    throw errore;
  }
}
