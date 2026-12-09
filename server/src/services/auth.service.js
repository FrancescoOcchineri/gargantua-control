import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db/prisma.js";
import { env } from "../config/env.js";

const HASH_FINTO = await bcrypt.hash("utente-inesistente", 12);

export async function login(username, password) {
  const utente = await prisma.utente.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      ruolo: true,
      attivo: true,
      passwordHash: true,
    },
  });

  const passwordGiusta = await bcrypt.compare(
    password,
    utente?.passwordHash ?? HASH_FINTO,
  );

  if (!utente || !passwordGiusta || utente.attivo !== 1) {
    return null;
  }

  const token = jwt.sign(
    { sub: String(utente.id), ruolo: utente.ruolo },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN },
  );

  return {
    token,
    utente: { id: utente.id, username: utente.username, ruolo: utente.ruolo },
  };
}

export async function utenteCorrente(id) {
  const utente = await prisma.utente.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      ruolo: true,
      attivo: true,
      createdAt: true,
    },
  });

  if (!utente || utente.attivo !== 1) {
    return null;
  }

  const { attivo, ...pubblico } = utente;
  return pubblico;
}
