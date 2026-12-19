import * as authService from "../services/auth.service.js";
import { credenzialiSchema } from "../schemas/auth.schema.js";

export async function login(req, res) {
  const { username, password } = credenzialiSchema.parse(req.body);

  const risultato = await authService.login(username, password);
  if (!risultato) {
    return res.status(401).json({ errore: "Credenziali non valide!" });
  }

  res.json(risultato);
}

export function me(req, res) {
  res.json(req.utente);
}
