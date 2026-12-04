import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  RASA_URL: z.url(),
});

const risultato = schema.safeParse(process.env);

if (!risultato.success) {
  console.error("Configurazione non valida, controlla il file .env:");
  for (const problema of risultato.error.issues) {
    console.error(`  - ${problema.path.join(".")}: ${problema.message}`);
  }
  process.exit(1);
}

export const env = risultato.data;
