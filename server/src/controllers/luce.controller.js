import { z } from "zod";
import * as luceService from "../services/luce.service.js";
import { modificheLuceSchema } from "../schemas/luce.schema.js";

const parametriSchema = z.object({
  id: z.string().min(1),
});

export async function elenco(req, res) {
  const luci = await luceService.elencoLuci();
  res.json({ luci });
}

export async function dettaglio(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const luce = await luceService.leggiLuce(id);
  res.json(luce);
}

export async function modifica(req, res) {
  const { id } = parametriSchema.parse(req.params);
  const modifiche = modificheLuceSchema.parse(req.body);
  const luce = await luceService.comandaLuce(id, modifiche, {
    origine: "pannello",
    utenteId: req.utente.id,
  });
  res.json(luce);
}
