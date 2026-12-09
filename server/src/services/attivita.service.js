import { prisma } from "../db/prisma.js";

const CAMPI = {
  id: true,
  origine: true,
  descrizione: true,
  entityId: true,
  esito: true,
  createdAt: true,
  utente: { select: { id: true, username: true } },
};

export async function registra({
  origine,
  descrizione,
  entityId = null,
  esito = "ok",
  utenteId = null,
}) {
  try {
    await prisma.attivita.create({
      data: {
        origine,
        descrizione: descrizione.slice(0, 500),
        entityId,
        esito,
        utenteId,
      },
    });
  } catch (errore) {
    console.error(
      `[registro] impossibile registrare "${descrizione}":`,
      errore,
    );
  }
}

export async function elencoAttivita({ limite, prima, origine, esito }) {
  const righe = await prisma.attivita.findMany({
    where: {
      ...(prima && { id: { lt: prima } }),
      ...(origine && { origine }),
      ...(esito && { esito }),
    },
    orderBy: { id: "desc" },
    take: limite + 1,
    select: CAMPI,
  });

  return {
    attivita: righe.slice(0, limite),
    altri: righe.length > limite,
  };
}

export async function svuotaAttivita() {
  await prisma.attivita.deleteMany({});
}
