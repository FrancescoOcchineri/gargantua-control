import { api } from "./client.js";

export const elencoLuci = () => api.get("/luci").then((dati) => dati.luci);

export const comandaLuce = (id, modifiche) =>
  api.patch(`/luci/${encodeURIComponent(id)}`, modifiche);
