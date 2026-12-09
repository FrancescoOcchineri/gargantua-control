import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./db/prisma.js";
import { avviaProgrammatore } from "./jobs/programmatore.js";

const server = app.listen(env.PORT, () => {
  console.log(
    `Server in ascolto su http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});

const fermaProgrammatore = avviaProgrammatore();

async function chiudi(segnale) {
  console.log(`${segnale} ricevuto, chiusura in corso...`);
  fermaProgrammatore();
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", chiudi);
process.on("SIGTERM", chiudi);
