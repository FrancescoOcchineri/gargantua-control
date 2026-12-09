import { z } from "zod";
import * as authService from "../services/auth.service.js";

const credenzialiSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export async function login(req, res) {
  const { username, password } = credenzialiSchema.parse(req.body);

  const risultato = await authService.login(username, password);
  if (!risultato) {
    return res.status(401).json({ errore: "Credenziali non valide!" });
  }

  res.json(risultato);
}

export async function me(req, res) {
  const utente = await authService.utenteCorrente(req.utente.id);
  if (!utente) {
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }

  res.json(utente);
}
