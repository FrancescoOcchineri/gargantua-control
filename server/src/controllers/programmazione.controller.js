import { z } from "zod";
import * as programmazioneService from "../services/programmazione.service.js";

const GIORNI = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"];

const parametriSchema = z.object({
  id: z.coerce.number().int().positive(),
});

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

const programmazioneSchema = z.strictObject({
  ...campi,
  giorni: campi.giorni.default([]),
  attiva: campi.attiva.default(1),
});

const modificaSchema = z
  .strictObject(campi)
  .partial()
  .refine((m) => Object.keys(m).length > 0, {
    message: "Indica almeno una modifica",
  });

export async function elenco(req, res) {
  const programmazioni = await programmazioneService.elencoProgrammazioni();
  res.json({ programmazioni });
}

export async function dettaglio(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const programmazione = await programmazioneService.leggiProgrammazione(id);
  res.json(programmazione);
}

export async function crea(req, res) {
  const dati = programmazioneSchema.parse(req.body);
  const programmazione = await programmazioneService.creaProgrammazione(dati);
  res.status(201).json(programmazione);
}

export async function modifica(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const dati = modificaSchema.parse(req.body);
  const programmazione = await programmazioneService.modificaProgrammazione(
    id,
    dati,
  );
  res.json(programmazione);
}

export async function elimina(req, res) {
  const { id } = parametriSchema.parse(req.params);
  await programmazioneService.eliminaProgrammazione(id);
  res.status(204).end();
}
