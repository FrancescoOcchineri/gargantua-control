import { z } from "zod";
import * as scenaService from "../services/scena.service.js";
import { impostazioneLuceSchema } from "../schemas/luce.schema.js";

const parametriSchema = z.object({
  id: z.coerce.number().int().positive(),
});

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

const scenaSchema = z.strictObject({
  nome: z.string().trim().min(1).max(50),
  icona: z.string().trim().max(30).nullable().optional(),
  descrizione: z.string().trim().max(200).nullable().optional(),
  luci: luciSchema,
});

const modificaSchema = scenaSchema
  .partial()
  .refine((m) => Object.keys(m).length > 0, {
    message: "Indica almeno una modifica",
  });

export async function elenco(req, res) {
  const scene = await scenaService.elencoScene();
  res.json({ scene });
}

export async function dettaglio(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const scena = await scenaService.leggiScena(id);
  res.json(scena);
}

export async function crea(req, res) {
  const dati = scenaSchema.parse(req.body);
  const scena = await scenaService.creaScena(req.utente.id, dati);
  res.status(201).json(scena);
}

export async function modifica(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const dati = modificaSchema.parse(req.body);
  const scena = await scenaService.modificaScena(id, dati);
  res.json(scena);
}

export async function elimina(req, res) {
  const { id } = parametriSchema.parse(req.params);
  await scenaService.eliminaScena(id);
  res.status(204).end();
}

export async function attiva(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const risultato = await scenaService.attivaScena(id, {
    origine: "pannello",
    utenteId: req.utente.id,
  });
  res.json(risultato);
}
