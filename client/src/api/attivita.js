import { api } from "./client.js";

export const elencoAttivita = (filtri) => api.get("/attivita", filtri);
export const svuotaAttivita = () => api.delete("/attivita");
