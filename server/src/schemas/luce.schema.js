import { z } from "zod";

export const entityIdLuce = z
  .string()
  .regex(
    /^light\.[a-z0-9_]+$/,
    "Deve essere l'id di una luce, per esempio light.atmosfera",
  );

const accesa = z.union([z.literal(0), z.literal(1)]);
const luminosita = z.number().int().min(1).max(100);
const colore = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Il colore deve essere nel formato #rrggbb")
  .transform((valore) => valore.toLowerCase());
const kelvin = z.number().int().min(1000).max(10000);

function conRegoleLuce(schema) {
  return schema
    .refine((l) => !(l.colore !== undefined && l.kelvin !== undefined), {
      message: "Colore e kelvin non possono essere usati insieme",
      path: ["kelvin"],
    })
    .refine(
      (l) =>
        !(
          l.accesa === 0 &&
          (l.luminosita !== undefined ||
            l.colore !== undefined ||
            l.kelvin !== undefined)
        ),
      {
        message: "Una luce spenta non ha luminosità, colore o kelvin",
        path: ["accesa"],
      },
    );
}

// PATCH /api/luci/:id
export const modificheLuceSchema = conRegoleLuce(
  z
    .strictObject({
      accesa: accesa.optional(),
      luminosita: luminosita.optional(),
      colore: colore.optional(),
      kelvin: kelvin.optional(),
    })
    .refine((m) => Object.keys(m).length > 0, {
      message: "Indica almeno una modifica",
    }),
);

export const impostazioneLuceSchema = conRegoleLuce(
  z.strictObject({
    entityId: entityIdLuce,
    accesa,
    luminosita: luminosita.optional(),
    colore: colore.optional(),
    kelvin: kelvin.optional(),
  }),
);

export const luceParametriSchema = z.object({
  id: z.string().min(1),
});
