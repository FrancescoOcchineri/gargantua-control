import * as attivitaService from "../services/attivita.service.js";
import { filtriAttivitaSchema } from "../schemas/attivita.schema.js";

export async function elenco(req, res) {
  const filtri = filtriAttivitaSchema.parse(req.query);
  const risultato = await attivitaService.elencoAttivita(filtri);
  res.json(risultato);
}

export async function svuota(req, res) {
  await attivitaService.svuotaAttivita();
  res.status(204).end();
}
