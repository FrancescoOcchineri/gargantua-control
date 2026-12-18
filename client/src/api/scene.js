import { api } from "./client.js";

export const elencoScene = () => api.get("/scene").then((dati) => dati.scene);
export const creaScena = (scena) => api.post("/scene", scena);
export const eliminaScena = (id) => api.delete(`/scene/${id}`);
export const attivaScena = (id) => api.post(`/scene/${id}/attiva`);
