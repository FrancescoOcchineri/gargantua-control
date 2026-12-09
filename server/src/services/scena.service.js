import { prisma } from "../db/prisma.js";
import { ErroreApp } from "../errors/errore-app.js";
import * as luceService from "./luce.service.js";
import { registra } from "./attivita.service.js";

const CAMPI_LUCE = {
  entityId: true,
  accesa: true,
  luminosita: true,
  colore: true,
  kelvin: true,
};

const CAMPI_SCENA = {
  id: true,
  nome: true,
  icona: true,
  descrizione: true,
  createdAt: true,
  updatedAt: true,
  luci: { select: CAMPI_LUCE, orderBy: { entityId: "asc" } },
};

async function verificaLuci(luci) {
  const esistenti = new Set(
    (await luceService.elencoLuci()).map((luce) => luce.id),
  );
  const sconosciute = luci
    .map((luce) => luce.entityId)
    .filter((id) => !esistenti.has(id));
  if (sconosciute.length > 0) {
    throw new ErroreApp(422, `Luci sconosciute: ${sconosciute.join(", ")}`);
  }
}

function inModifiche(impostazione) {
  const { entityId, ...valori } = impostazione;
  return Object.fromEntries(
    Object.entries(valori).filter(([, valore]) => valore !== null),
  );
}

function inRisultato(entityId, esito) {
  if (esito.status === "fulfilled") {
    return { entityId, esito: "ok" };
  }
  const errore = esito.reason;
  if (!(errore instanceof ErroreApp)) {
    console.error(`Attivazione di ${entityId} fallita:`, errore);
  }
  return {
    entityId,
    esito: "errore",
    errore: errore instanceof ErroreApp ? errore.message : "Errore imprevisto",
  };
}

function descriviAttivazione(nome, risultati) {
  const riuscite = risultati.filter((r) => r.esito === "ok").length;
  const errori = risultati
    .filter((r) => r.esito === "errore")
    .map((r) => r.errore);
  const dettaglio = errori.length > 0 ? ` (${errori.join("; ")})` : "";
  return `Scena ${nome} attivata: ${riuscite}/${risultati.length} luci${dettaglio}`;
}

export async function elencoScene() {
  const scene = await prisma.scena.findMany({
    select: {
      id: true,
      nome: true,
      icona: true,
      descrizione: true,
      _count: { select: { luci: true } },
    },
    orderBy: { nome: "asc" },
  });

  return scene.map(({ _count, ...scena }) => ({
    ...scena,
    numeroLuci: _count.luci,
  }));
}

export async function leggiScena(id) {
  const scena = await prisma.scena.findUnique({
    where: { id },
    select: CAMPI_SCENA,
  });
  if (!scena) {
    throw new ErroreApp(404, "Scena non trovata");
  }
  return scena;
}

export async function creaScena(utenteId, dati) {
  await verificaLuci(dati.luci);

  return prisma.scena.create({
    data: {
      nome: dati.nome,
      icona: dati.icona,
      descrizione: dati.descrizione,
      creataDaId: utenteId,
      luci: { create: dati.luci },
    },
    select: CAMPI_SCENA,
  });
}

export async function modificaScena(id, dati) {
  const { luci, ...campi } = dati;

  if (luci) {
    await verificaLuci(luci);
  }

  return prisma.scena.update({
    where: { id },
    data: {
      ...campi,
      ...(luci && { luci: { deleteMany: {}, create: luci } }),
    },
    select: CAMPI_SCENA,
  });
}

export async function eliminaScena(id) {
  await prisma.scena.delete({ where: { id } });
}

export async function attivaScena(id, contesto) {
  const scena = await leggiScena(id);
  const esiti = await Promise.allSettled(
    scena.luci.map((luce) =>
      luceService.comandaLuce(luce.entityId, inModifiche(luce)),
    ),
  );

  const risultati = scena.luci.map((luce, i) =>
    inRisultato(luce.entityId, esiti[i]),
  );

  if (contesto) {
    await registra({
      ...contesto,
      descrizione: descriviAttivazione(scena.nome, risultati),
      esito: risultati.some((r) => r.esito === "errore") ? "errore" : "ok",
    });
  }

  if (risultati.every((r) => r.esito === "errore")) {
    throw new ErroreApp(502, "Nessuna luce della scena ha risposto");
  }

  return { scena: { id: scena.id, nome: scena.nome }, risultati };
}
