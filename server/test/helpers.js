import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../src/db/prisma.js";
import { env } from "../src/config/env.js";

export const PASSWORD = "password-di-prova";

export async function svuotaDatabase() {
  await prisma.$executeRaw`TRUNCATE TABLE "attivita", "iscrizioni_push", "programmazioni", "impostazioni_luce", "scene", "messaggi", "utenti" RESTART IDENTITY CASCADE`;
}

let hashPassword;

export async function creaUtente({
  username = "mario",
  ruolo = "utente",
  attivo = 1,
} = {}) {
  hashPassword ??= await bcrypt.hash(PASSWORD, 4);
  return prisma.utente.create({
    data: { username, passwordHash: hashPassword, ruolo, attivo },
  });
}

export function tokenPer(utente, opzioni = {}) {
  return jwt.sign(
    { sub: String(utente.id), ruolo: utente.ruolo },
    env.JWT_SECRET,
    { expiresIn: "1h", ...opzioni },
  );
}
