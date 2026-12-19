import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { svuotaDatabase, creaUtente, tokenPer, PASSWORD } from "./helpers.js";
import { prisma } from "../src/db/prisma.js";

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await svuotaDatabase();
    await creaUtente({ username: "mario" });
  });

  it("con le credenziali giuste restituisce token e utente", async () => {
    const risposta = await request(app)
      .post("/api/auth/login")
      .send({ username: "mario", password: PASSWORD });

    expect(risposta.status).toBe(200);
    expect(risposta.body).toHaveProperty("token");
    expect(risposta.body.utente).toEqual({
      id: 1,
      username: "mario",
      ruolo: "utente",
    });
  });

  it("non restituisce mai l'hash della password", async () => {
    const risposta = await request(app)
      .post("/api/auth/login")
      .send({ username: "mario", password: PASSWORD });

    expect(risposta.body.utente).not.toHaveProperty("passwordHash");
  });

  it("password sbagliata e utente inesistente danno la stessa risposta", async () => {
    const passwordSbagliata = await request(app)
      .post("/api/auth/login")
      .send({ username: "mario", password: "sbagliata" });

    const utenteInesistente = await request(app)
      .post("/api/auth/login")
      .send({ username: "nessuno", password: "sbagliata" });

    expect(passwordSbagliata.status).toBe(401);
    expect(utenteInesistente.status).toBe(401);
    expect(utenteInesistente.body).toEqual(passwordSbagliata.body);
  });

  it("un utente disattivato non entra", async () => {
    await creaUtente({ username: "luigi", attivo: 0 });

    const risposta = await request(app)
      .post("/api/auth/login")
      .send({ username: "luigi", password: PASSWORD });

    expect(risposta.status).toBe(401);
  });

  it("senza password risponde 400 indicando il campo", async () => {
    const risposta = await request(app)
      .post("/api/auth/login")
      .send({ username: "mario" });

    expect(risposta.status).toBe(400);
    expect(risposta.body.dettagli).toEqual(
      expect.arrayContaining([expect.objectContaining({ campo: "password" })]),
    );
  });
});

describe("GET /api/auth/me", () => {
  let utente;

  beforeEach(async () => {
    await svuotaDatabase();
    utente = await creaUtente({ username: "mario" });
  });

  it("con un token valido restituisce l'utente", async () => {
    const risposta = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${tokenPer(utente)}`);

    expect(risposta.status).toBe(200);
    expect(risposta.body).toMatchObject({ id: utente.id, username: "mario" });
  });

  it("senza token risponde 401", async () => {
    const risposta = await request(app).get("/api/auth/me");

    expect(risposta.status).toBe(401);
  });

  it("con un token scaduto dice che la sessione è scaduta", async () => {
    const scaduto = tokenPer(utente, { expiresIn: "-10s" });

    const risposta = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${scaduto}`);

    expect(risposta.status).toBe(401);
    expect(risposta.body.errore).toMatch(/scaduta/i);
  });
});

describe("richiediAuth", () => {
  beforeEach(svuotaDatabase);

  it("un utente disattivato dopo il login non passa più", async () => {
    const utente = await creaUtente({ username: "mario" });
    const token = tokenPer(utente);
    await prisma.utente.update({
      where: { id: utente.id },
      data: { attivo: 0 },
    });

    const risposta = await request(app)
      .get("/api/scene")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(401);
  });

  it("un utente eliminato non passa più", async () => {
    const utente = await creaUtente({ username: "mario" });
    const token = tokenPer(utente);
    await prisma.utente.delete({ where: { id: utente.id } });

    const risposta = await request(app)
      .get("/api/scene")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(401);
  });

  it("un admin retrocesso perde subito i permessi", async () => {
    const utente = await creaUtente({ username: "mario", ruolo: "admin" });
    const token = tokenPer(utente);
    await prisma.utente.update({
      where: { id: utente.id },
      data: { ruolo: "utente" },
    });

    const risposta = await request(app)
      .delete("/api/attivita")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(403);
  });
});
