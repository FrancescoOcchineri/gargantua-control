import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { utenteCorrente } from "../services/auth.service.js";

export async function richiediAuth(req, res, next) {
  const intestazione = req.headers.authorization;

  if (!intestazione?.startsWith("Bearer ")) {
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }

  const token = intestazione.slice("Bearer ".length);

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch (errore) {
    if (errore instanceof jwt.TokenExpiredError) {
      return res
        .status(401)
        .json({ errore: "Sessione scaduta, accedi di nuovo" });
    }
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }

  const utente = await utenteCorrente(Number(payload.sub));
  if (!utente) {
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }

  req.utente = utente;
  next();
}
