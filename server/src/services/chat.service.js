import { prisma } from "../db/prisma.js";
import { env } from "../config/env.js";
import { ErroreApp } from "../errors/errore-app.js";
import { registra } from "./attivita.service.js";

const CAMPI_PUBBLICI = { id: true, autore: true, testo: true, createdAt: true };

async function chiediATars(utenteId, testo) {
  let risposta;
  try {
    risposta = await fetch(`${env.RASA_URL}/webhooks/rest/webhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sender: String(utenteId), message: testo }),
      signal: AbortSignal.timeout(env.RASA_TIMEOUT_MS),
    });
  } catch (errore) {
    if (errore.name === "TimeoutError") {
      throw new ErroreApp(504, "TARS non ha risposto in tempo");
    }
    console.error("Chiamata a Rasa fallita:", errore);
    throw new ErroreApp(502, "TARS non è raggiungibile");
  }

  if (!risposta.ok) {
    console.error(`Rasa ha risposto ${risposta.status}`);
    throw new ErroreApp(502, "TARS ha risposto con un errore");
  }

  const elementi = await risposta.json();
  return elementi
    .filter((elemento) => elemento.text)
    .map((elemento) => elemento.text);
}

export async function inviaMessaggio(utenteId, testo) {
  let testi;
  try {
    testi = await chiediATars(utenteId, testo);
  } catch (errore) {
    const motivo =
      errore instanceof ErroreApp ? errore.message : "errore imprevisto";
    await registra({
      origine: "chat",
      descrizione: `"${testo}" senza risposta: ${motivo}`,
      esito: "errore",
      utenteId,
    });
    throw errore;
  }

  const messaggi = await prisma.$transaction([
    prisma.messaggio.create({
      data: { utenteId, autore: "utente", testo },
      select: CAMPI_PUBBLICI,
    }),
    ...testi.map((testoTars) =>
      prisma.messaggio.create({
        data: { utenteId, autore: "tars", testo: testoTars },
        select: CAMPI_PUBBLICI,
      }),
    ),
  ]);

  await registra({
    origine: "chat",
    descrizione: `"${testo}" → ${testi.join(" ") || "(nessuna risposta)"}`,
    utenteId,
  });

  return messaggi;
}

export async function leggiCronologia(utenteId, limite, prima) {
  const righe = await prisma.messaggio.findMany({
    where: {
      utenteId,
      ...(prima && { id: { lt: prima } }),
    },
    orderBy: { id: "desc" },
    take: limite + 1,
    select: CAMPI_PUBBLICI,
  });

  const altri = righe.length > limite;
  const messaggi = righe.slice(0, limite);

  return { messaggi, altri };
}

export async function svuotaCronologia(utenteId) {
  await prisma.messaggio.deleteMany({
    where: { utenteId },
  });
}
