import * as programmazioneService from "../services/programmazione.service.js";
import { idParametriSchema } from "../schemas/comuni.schema.js";
import {
  programmazioneSchema,
  modificaProgrammazioneSchema,
} from "../schemas/programmazione.schema.js";

export async function elenco(req, res) {
  const programmazioni = await programmazioneService.elencoProgrammazioni();
  res.json({ programmazioni });
}

export async function dettaglio(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  const programmazione = await programmazioneService.leggiProgrammazione(id);
  res.json(programmazione);
}

export async function crea(req, res) {
  const dati = programmazioneSchema.parse(req.body);
  const programmazione = await programmazioneService.creaProgrammazione(dati);
  res.status(201).json(programmazione);
}

export async function modifica(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  const dati = modificaProgrammazioneSchema.parse(req.body);
  const programmazione = await programmazioneService.modificaProgrammazione(
    id,
    dati,
  );
  res.json(programmazione);
}

export async function elimina(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  await programmazioneService.eliminaProgrammazione(id);
  res.status(204).end();
}
