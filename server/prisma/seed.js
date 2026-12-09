import bcrypt from "bcrypt";
import { z } from "zod";
import { prisma } from "../src/db/prisma.js";

const schema = z.object({
  ADMIN_USERNAME: z.string().trim().min(3),
  ADMIN_PASSWORD: z.string().min(5),
});

const risultato = schema.safeParse(process.env);

if (!risultato.success) {
  console.error("Seed non eseguito, controlla il file .env:");
  for (const problema of risultato.error.issues) {
    console.error(`  - ${problema.path.join(".")}: ${problema.message}`);
  }
  process.exit(1);
}

const { ADMIN_USERNAME, ADMIN_PASSWORD } = risultato.data;

try {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const admin = await prisma.utente.upsert({
    where: { username: ADMIN_USERNAME },
    create: {
      username: ADMIN_USERNAME,
      passwordHash,
      ruolo: "admin",
    },
    update: {},
  });

  console.log(`Admin "${admin.username}" pronto.`);
} catch (errore) {
  console.error("Seed fallito:", errore);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
