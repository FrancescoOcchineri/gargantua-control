import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/db/prisma.js";
import { registra } from "../src/services/attivita.service.js";
import { svuotaDatabase, creaUtente, tokenPer } from "./helpers.js";

let utente;
let admin;

const con = (persona, richiesta) =>
  richiesta.set("Authorization", `Bearer ${tokenPer(persona)}`);

async function riempiRegistro() {
  await prisma.attivita.createMany({
    data: [
      {
        origine: "pannello",
        descrizione: "Atmosfera accesa",
        utenteId: utente.id,
      },
      {
        origine: "programmazione",
        descrizione: "Scena Cinema attivata: 2/2 luci",
      },
      { origine: "chat", descrizione: '"ciao" → Ciao.', utenteId: utente.id },
      {
        origine: "programmazione",
        descrizione: "Scena Notte attivata: 0/1 luci",
        esito: "errore",
      },
      {
        origine: "pannello",
        descrizione: "Principale spenta",
        utenteId: admin.id,
      },
    ],
  });
}

beforeEach(async () => {
  await svuotaDatabase();
  utente = await creaUtente({ username: "mario", ruolo: "utente" });
  admin = await creaUtente({ username: "fraokk", ruolo: "admin" });
});

describe("GET /api/attivita", () => {
  it("restituisce le attività dalla più recente, con l'utente", async () => {
    await riempiRegistro();

    const risposta = await con(utente, request(app).get("/api/attivita"));

    expect(risposta.status).toBe(200);
    expect(risposta.body.attivita.map((a) => a.id)).toEqual([5, 4, 3, 2, 1]);
    expect(risposta.body.attivita[0].utente).toEqual({
      id: admin.id,
      username: "fraokk",
    });
    expect(risposta.body.attivita[1].utente).toBeNull();
    expect(risposta.body.altri).toBe(false);
  });

  it("filtra per origine ed esito", async () => {
    await riempiRegistro();

    const perOrigine = await con(
      utente,
      request(app).get("/api/attivita").query({ origine: "programmazione" }),
    );
    const perEsito = await con(
      utente,
      request(app).get("/api/attivita").query({ esito: "errore" }),
    );
    const insieme = await con(
      utente,
      request(app)
        .get("/api/attivita")
        .query({ origine: "programmazione", esito: "errore" }),
    );

    expect(perOrigine.body.attivita.map((a) => a.id)).toEqual([4, 2]);
    expect(perEsito.body.attivita.map((a) => a.id)).toEqual([4]);
    expect(insieme.body.attivita.map((a) => a.id)).toEqual([4]);
  });

  it("si sfoglia a pagine con limite e prima", async () => {
    await riempiRegistro();

    const pagina1 = await con(
      utente,
      request(app).get("/api/attivita").query({ limite: 2 }),
    );
    const pagina2 = await con(
      utente,
      request(app).get("/api/attivita").query({ limite: 2, prima: 4 }),
    );
    const pagina3 = await con(
      utente,
      request(app).get("/api/attivita").query({ limite: 2, prima: 2 }),
    );

    expect(pagina1.body).toMatchObject({ altri: true });
    expect(pagina1.body.attivita.map((a) => a.id)).toEqual([5, 4]);
    expect(pagina2.body.attivita.map((a) => a.id)).toEqual([3, 2]);
    expect(pagina3.body.attivita.map((a) => a.id)).toEqual([1]);
    expect(pagina3.body.altri).toBe(false);
  });

  it("un'origine sconosciuta dà 400", async () => {
    const risposta = await con(
      utente,
      request(app).get("/api/attivita").query({ origine: "telepatia" }),
    );

    expect(risposta.status).toBe(400);
  });
});

describe("DELETE /api/attivita", () => {
  it("un utente normale riceve 403 e il registro resta intatto", async () => {
    await riempiRegistro();

    const risposta = await con(utente, request(app).delete("/api/attivita"));

    expect(risposta.status).toBe(403);
    expect(await prisma.attivita.count()).toBe(5);
  });

  it("un admin svuota il registro", async () => {
    await riempiRegistro();

    const risposta = await con(admin, request(app).delete("/api/attivita"));

    expect(risposta.status).toBe(204);
    expect(await prisma.attivita.count()).toBe(0);
  });
});

describe("registra", () => {
  it("non lancia mai errori, nemmeno se la scrittura fallisce", async () => {
    const silenzioso = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      registra({
        origine: "pannello",
        descrizione: "Atmosfera accesa",
        utenteId: 999,
      }),
    ).resolves.toBeUndefined();

    expect(silenzioso).toHaveBeenCalledTimes(1);
    expect(await prisma.attivita.count()).toBe(0);
    silenzioso.mockRestore();
  });
});
