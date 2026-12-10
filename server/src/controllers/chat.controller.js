import * as chatService from "../services/chat.service.js";
import { messaggioSchema, cronologiaSchema } from "../schemas/chat.schema.js";

export async function invia(req, res) {
  const { testo } = messaggioSchema.parse(req.body);

  const messaggi = await chatService.inviaMessaggio(req.utente.id, testo);

  res.status(201).json({ messaggi });
}

export async function cronologia(req, res) {
  const { limite, prima } = cronologiaSchema.parse(req.query);

  const risultato = await chatService.leggiCronologia(
    req.utente.id,
    limite,
    prima,
  );

  res.json(risultato);
}

export async function svuota(req, res) {
  await chatService.svuotaCronologia(req.utente.id);

  res.status(204).end();
}
