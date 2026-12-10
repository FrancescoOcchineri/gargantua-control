import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("pagina di benvenuto", () => {
  it("l'indirizzo del server mostra la pagina, senza token", async () => {
    const risposta = await request(app).get("/");

    expect(risposta.status).toBe(200);
    expect(risposta.headers["content-type"]).toMatch(/html/);
    expect(risposta.text).toContain("gargantua-control");
  });

  it("GET /api presenta l'API in JSON", async () => {
    const risposta = await request(app).get("/api");

    expect(risposta.status).toBe(200);
    expect(risposta.body).toMatchObject({ documentazione: "/api/docs" });
  });
});

describe("documentazione", () => {
  it("il documento OpenAPI è pubblico e descrive tutte le API", async () => {
    const risposta = await request(app).get("/api/docs/openapi.json");

    expect(risposta.status).toBe(200);
    expect(risposta.body.openapi).toBe("3.1.0");
    expect(Object.keys(risposta.body.paths)).toEqual(
      expect.arrayContaining([
        "/health",
        "/auth/login",
        "/auth/me",
        "/chat",
        "/luci",
        "/luci/{id}",
        "/scene",
        "/scene/{id}",
        "/scene/{id}/attiva",
        "/programmazioni",
        "/programmazioni/{id}",
        "/attivita",
      ]),
    );
  });

  it("le regole dei body arrivano dagli schemi Zod", async () => {
    const risposta = await request(app).get("/api/docs/openapi.json");

    const body =
      risposta.body.paths["/luci/{id}"].patch.requestBody.content[
        "application/json"
      ].schema;
    expect(body.properties.luminosita).toMatchObject({
      minimum: 1,
      maximum: 100,
    });
    expect(body.additionalProperties).toBe(false);
  });

  it("la pagina di Swagger UI si apre senza token", async () => {
    const risposta = await request(app).get("/api/docs/");

    expect(risposta.status).toBe(200);
    expect(risposta.headers["content-type"]).toMatch(/html/);
  });
});
