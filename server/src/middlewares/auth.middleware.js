import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function richiediAuth(req, res, next) {
  const intestazione = req.headers.authorization;

  if (!intestazione?.startsWith("Bearer ")) {
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }

  const token = intestazione.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.utente = { id: Number(payload.sub), ruolo: payload.ruolo };
    next();
  } catch (errore) {
    if (errore instanceof jwt.TokenExpiredError) {
      return res
        .status(401)
        .json({ errore: "Sessione scaduta, accedi di nuovo" });
    }
    return res.status(401).json({ errore: "Accesso non autorizzato" });
  }
}
