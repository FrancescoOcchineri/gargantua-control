import { rateLimit } from "express-rate-limit";

export const limiteLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    errore: "Troppi tentativi di accesso! Riprova tra qualche minuto",
  },
});
