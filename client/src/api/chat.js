import { api } from "./client.js";

export const leggiCronologia = (prima) => api.get("/chat", { prima });
export const inviaMessaggio = (testo) => api.post("/chat", { testo });
export const svuotaCronologia = () => api.delete("/chat");
