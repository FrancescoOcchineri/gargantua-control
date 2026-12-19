import { api } from "./client.js";

export const elencoProgrammazioni = () =>
  api.get("/programmazioni").then((dati) => dati.programmazioni);

export const creaProgrammazione = (dati) => api.post("/programmazioni", dati);

export const modificaProgrammazione = (id, dati) =>
  api.patch(`/programmazioni/${id}`, dati);

export const eliminaProgrammazione = (id) =>
  api.delete(`/programmazioni/${id}`);
