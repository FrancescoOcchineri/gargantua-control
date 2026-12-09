import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  RASA_URL: z.url(),
  RASA_TIMEOUT_MS: z.coerce.number().int().positive().default(100000),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("7d"),
  HA_URL: z.url(),
  HA_TOKEN: z.string().min(1),
  HA_TIMEOUT_MS: z.coerce.number().int().positive().default(10000),
  FUSO_ORARIO: z
    .string()
    .default("Europe/Rome")
    .refine((fuso) => {
      try {
        new Intl.DateTimeFormat("it-IT", { timeZone: fuso });
        return true;
      } catch {
        return false;
      }
    }, "Fuso orario sconosciuto!"),
  CORS_ORIGINI: z
    .string()
    .default("http://localhost:5173")
    .transform((testo) =>
      testo
        .split(",")
        .map((origine) => origine.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.url()).min(1)),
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
