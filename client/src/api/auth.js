import { api } from "./client.js";

export const accedi = (username, password) =>
  api.post("/auth/login", { username, password });

export const utenteCorrente = () => api.get("/auth/me");
