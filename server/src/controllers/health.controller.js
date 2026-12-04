import { statoServer } from "../services/health.service.js";

export function stato(req, res) {
  const dati = statoServer();
  res.status(200).json(dati);
}
