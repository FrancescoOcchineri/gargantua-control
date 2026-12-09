export function richiediRuolo(...ruoli) {
  return (req, res, next) => {
    if (!ruoli.includes(req.utente?.ruolo)) {
      return res
        .status(403)
        .json({ errore: "Non hai i permessi per questa operazione" });
    }
    next();
  };
}
