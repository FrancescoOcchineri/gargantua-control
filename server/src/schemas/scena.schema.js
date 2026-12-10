import { z } from "zod";
import { impostazioneLuceSchema } from "./luce.schema.js";

const luciSchema = z
  .array(impostazioneLuceSchema)
  .min(1, "Una scena deve avere almeno una luce")
  .max(50)
  .refine(
    (luci) => new Set(luci.map((luce) => luce.entityId)).size === luci.length,
    {
      message: "La stessa luce compare più di una volta",
    },
  );

export const scenaSchema = z.strictObject({
  nome: z.string().trim().min(1).max(50),
  icona: z.string().trim().max(30).nullable().optional(),
  descrizione: z.string().trim().max(200).nullable().optional(),
  luci: luciSchema,
});

export const modificaScenaSchema = scenaSchema
  .partial()
  .refine((m) => Object.keys(m).length > 0, {
    message: "Indica almeno una modifica",
  });
