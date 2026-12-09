import { prisma } from "../db/prisma.js";
import { env } from "../config/env.js";
import { ErroreApp } from "../errors/errore-app.js";
import * as scenaService from "./scena.service.js";

const CAMPI = {
  id: true,
  orario: true,
  giorni: true,
  attiva: true,
  ultimaEsecuzione: true,
  createdAt: true,
  updatedAt: true,
  scena: { select: { id: true, nome: true } },
};

async function verificaScena(scenaId) {
  const scena = await prisma.scena.findUnique({
    where: { id: scenaId },
    select: { id: true },
  });
  if (!scena) {
    throw new ErroreApp(422, "Scena inesistente");
  }
}

const formato = new Intl.DateTimeFormat("it-IT", {
  timeZone: env.FUSO_ORARIO,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function momento(data) {
  const parti = formato.formatToParts(data);
  const valore = (tipo) => parti.find((parte) => parte.type === tipo).value;
  return {
    orario: `${valore("hour")}:${valore("minute")}`,
    giorno: valore("weekday"),
  };
}

export function elencoProgrammazioni() {
  return prisma.programmazione.findMany({
    select: CAMPI,
    orderBy: [{ orario: "asc" }, { id: "asc" }],
  });
}

export async function leggiProgrammazione(id) {
  const programmazione = await prisma.programmazione.findUnique({
    where: { id },
    select: CAMPI,
  });
  if (!programmazione) {
    throw new ErroreApp(404, "Programmazione non trovata");
  }
  return programmazione;
}

export async function creaProgrammazione(dati) {
  await verificaScena(dati.scenaId);
  return prisma.programmazione.create({ data: dati, select: CAMPI });
}

export async function modificaProgrammazione(id, dati) {
  if (dati.scenaId !== undefined) {
    await verificaScena(dati.scenaId);
  }
  return prisma.programmazione.update({
    where: { id },
    data: dati,
    select: CAMPI,
  });
}

export async function eliminaProgrammazione(id) {
  await prisma.programmazione.delete({ where: { id } });
}

export async function eseguiDovute(adesso = new Date()) {
  const { orario, giorno } = momento(adesso);

  const inizioMinuto = new Date(adesso);
  inizioMinuto.setSeconds(0, 0);

  const dovute = await prisma.programmazione.findMany({
    where: {
      attiva: 1,
      orario,
      OR: [{ giorni: { isEmpty: true } }, { giorni: { has: giorno } }],
    },
    select: { id: true, scenaId: true },
  });

  for (const programmazione of dovute) {
    try {
      const { count } = await prisma.programmazione.updateMany({
        where: {
          id: programmazione.id,
          OR: [
            { ultimaEsecuzione: null },
            { ultimaEsecuzione: { lt: inizioMinuto } },
          ],
        },
        data: { ultimaEsecuzione: adesso },
      });
      if (count === 0) continue;

      const { scena, risultati } = await scenaService.attivaScena(
        programmazione.scenaId,
        { origine: "programmazione" },
      );
      const riuscite = risultati.filter((r) => r.esito === "ok").length;
      console.log(
        `[programmatore] ${giorno} ${orario}: "${scena.nome}" attivata, ${riuscite}/${risultati.length} luci ok`,
      );
    } catch (errore) {
      console.error(
        `[programmatore] programmazione ${programmazione.id} fallita:`,
        errore,
      );
    }
  }
}
