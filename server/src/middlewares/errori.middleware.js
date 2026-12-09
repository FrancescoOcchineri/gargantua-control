import { z } from "zod";
import { ErroreApp } from "../errors/errore-app.js";
import { env } from "../config/env.js";

export function gestoreErrori(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ErroreApp) {
    return res.status(err.stato).json({ errore: err.message });
  }

  if (err instanceof z.ZodError) {
    return res.status(400).json({
      errore: "Dati non validi",
      dettagli: err.issues.map((problema) => ({
        campo: problema.path.join("."),
        messaggio: problema.message,
      })),
    });
  }

  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ errore: "Il corpo della richiesta non è un JSON valido" });
  }

  if (err.type === "entity.too.large") {
    return res
      .status(413)
      .json({ errore: "Il corpo della richiesta è troppo grande" });
  }

  if (err.name === "PrismaClientKnownRequestError") {
    if (err.code === "P2002") {
      return res
        .status(409)
        .json({ errore: "Esiste già un elemento con questi dati" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ errore: "Elemento non trovato" });
    }
  }

  console.error(err);
  res.status(500).json({
    errore: "Errore interno del server",
    ...(env.NODE_ENV === "development" && { dettaglio: err.message }),
  });
}
