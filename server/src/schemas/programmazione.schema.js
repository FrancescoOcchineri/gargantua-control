import { z } from "zod";

export const GIORNI = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];

const campi = {
  scenaId: z.number().int().positive(),
  orario: z
    .string()
    .regex(
      /^([01]\d|2[0-3]):[0-5]\d$/,
      "L'orario deve essere nel formato HH:MM, da 00:00 a 23:59",
    ),
  giorni: z
    .array(z.enum(GIORNI))
    .max(7)
    .refine((giorni) => new Set(giorni).size === giorni.length, {
      message: "Un giorno compare più di una volta",
    }),
  attiva: z.union([z.literal(0), z.literal(1)]),
};

export const programmazioneSchema = z.strictObject({
  ...campi,
  giorni: campi.giorni.default([]),
  attiva: campi.attiva.default(1),
});

export const modificaProgrammazioneSchema = z
  .strictObject(campi)
  .partial()
  .refine((m) => Object.keys(m).length > 0, {
    message: "Indica almeno una modifica",
  });
