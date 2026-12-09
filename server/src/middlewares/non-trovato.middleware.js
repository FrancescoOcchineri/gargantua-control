export function nonTrovato(req, res) {
  res
    .status(404)
    .json({ errore: `Risorsa non trovata: ${req.method} ${req.originalUrl}` });
}
