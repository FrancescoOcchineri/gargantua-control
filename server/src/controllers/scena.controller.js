import * as scenaService from "../services/scena.service.js";
import { idParametriSchema } from "../schemas/comuni.schema.js";
import { scenaSchema, modificaScenaSchema } from "../schemas/scena.schema.js";

export async function elenco(req, res) {
  const scene = await scenaService.elencoScene();
  res.json({ scene });
}

export async function dettaglio(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  const scena = await scenaService.leggiScena(id);
  res.json(scena);
}

export async function crea(req, res) {
  const dati = scenaSchema.parse(req.body);
  const scena = await scenaService.creaScena(req.utente.id, dati);
  res.status(201).json(scena);
}

export async function modifica(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  const dati = modificaScenaSchema.parse(req.body);
  const scena = await scenaService.modificaScena(id, dati);
  res.json(scena);
}

export async function elimina(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  await scenaService.eliminaScena(id);
  res.status(204).end();
}

export async function attiva(req, res) {
  const { id } = idParametriSchema.parse(req.params);
  const risultato = await scenaService.attivaScena(id, {
    origine: "pannello",
    utenteId: req.utente.id,
  });
  res.json(risultato);
}
