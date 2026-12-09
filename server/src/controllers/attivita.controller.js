import { z } from "zod";
import * as attivitaService from "../services/attivita.service.js";

const ORIGINI = ["pannello", "programmazione", "chat", "voce"];

const filtriSchema = z.object({
  limite: z.coerce.number().int().min(1).max(100).default(30),
  prima: z.coerce.number().int().positive().optional(),
  origine: z.enum(ORIGINI).optional(),
  esito: z.enum(["ok", "errore"]).optional(),
});

export async function elenco(req, res) {
  const filtri = filtriSchema.parse(req.query);
  const risultato = await attivitaService.elencoAttivita(filtri);
  res.json(risultato);
}

export async function svuota(req, res) {
  await attivitaService.svuotaAttivita();
  res.status(204).end();
}
