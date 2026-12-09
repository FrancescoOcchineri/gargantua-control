import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("Gestione degli errori", () => {
  it("un URL inesistente risponde 404 in JSON", async () => {
    const risposta = await request(app).get("/inesistente");

    expect(risposta.status).toBe(404);
    expect(risposta.headers["content-type"]).toMatch(/json/);
    expect(risposta.body.errore).toMatch(/GET \/inesistente/);
  });

  it("sotto /api, senza token, un URL inesistente risponde 401", async () => {
    const risposta = await request(app).get("/api/auth/inesistente");

    expect(risposta.status).toBe(401);
  });

  it("un JSON malformato risponde 400", async () => {
    const risposta = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send('{ "username": ');

    expect(risposta.status).toBe(400);
    expect(risposta.body.errore).toMatch(/JSON/);
  });

  it("un body troppo grande risponde 413", async () => {
    const risposta = await request(app)
      .post("/api/auth/login")
      .send({ username: "x".repeat(11000), password: "x" });

    expect(risposta.status).toBe(413);
    expect(risposta.body).toHaveProperty("errore");
  });
});

describe("Sicurezza delle risposte", () => {
  it("ha gli header di helmet e non rivela Express", async () => {
    const risposta = await request(app).get("/api/health");

    expect(risposta.headers["x-content-type-options"]).toBe("nosniff");
    expect(risposta.headers).toHaveProperty("content-security-policy");
    expect(risposta.headers).not.toHaveProperty("x-powered-by");
  });

  it("ammette le origini configurate", async () => {
    const risposta = await request(app)
      .get("/api/health")
      .set("Origin", "http://localhost:5173");

    expect(risposta.headers["access-control-allow-origin"]).toBe(
      "http://localhost:5173",
    );
  });

  it("non ammette le altre origini", async () => {
    const risposta = await request(app)
      .get("/api/health")
      .set("Origin", "http://sito-cattivo.com");

    expect(risposta.headers).not.toHaveProperty("access-control-allow-origin");
  });
});
