import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/db/prisma.js";
import * as ha from "../src/services/ha.service.js";
import { svuotaDatabase, creaUtente, tokenPer } from "./helpers.js";

vi.mock("../src/services/ha.service.js");

function luceColorata(entityId, nome) {
  return {
    entity_id: entityId,
    state: "on",
    attributes: {
      friendly_name: nome,
      brightness: 255,
      color_mode: "hs",
      rgb_color: [255, 255, 255],
      supported_color_modes: ["color_temp", "hs"],
    },
  };
}

const CINEMA = {
  nome: "Cinema",
  icona: "film",
  luci: [
    {
      entityId: "light.atmosfera",
      accesa: 1,
      luminosita: 20,
      colore: "#0000FF",
    },
    { entityId: "light.principale", accesa: 0 },
  ],
};

let token;
let stati;

const conToken = (richiesta) =>
  richiesta.set("Authorization", `Bearer ${token}`);

async function creaCinema() {
  const risposta = await conToken(request(app).post("/api/scene")).send(CINEMA);
  return risposta.body.id;
}

beforeEach(async () => {
  vi.resetAllMocks();
  await svuotaDatabase();
  token = tokenPer(await creaUtente());

  stati = {
    "light.atmosfera": luceColorata("light.atmosfera", "Atmosfera"),
    "light.principale": luceColorata("light.principale", "Principale"),
  };
  ha.leggiStati.mockImplementation(async () => Object.values(stati));
  ha.leggiStato.mockImplementation(async (id) => stati[id] ?? null);
  ha.chiamaServizio.mockResolvedValue([]);
});

describe("POST /api/scene", () => {
  it("crea la scena con le sue luci", async () => {
    const risposta = await conToken(request(app).post("/api/scene")).send(
      CINEMA,
    );

    expect(risposta.status).toBe(201);
    expect(risposta.body).toMatchObject({
      id: 1,
      nome: "Cinema",
      icona: "film",
      descrizione: null,
    });
    expect(risposta.body.luci).toEqual([
      {
        entityId: "light.atmosfera",
        accesa: 1,
        luminosita: 20,
        colore: "#0000ff",
        kelvin: null,
      },
      {
        entityId: "light.principale",
        accesa: 0,
        luminosita: null,
        colore: null,
        kelvin: null,
      },
    ]);
  });

  it("un nome già usato dà 409", async () => {
    await creaCinema();

    const risposta = await conToken(request(app).post("/api/scene")).send(
      CINEMA,
    );

    expect(risposta.status).toBe(409);
  });

  it("la stessa luce due volte dà 400", async () => {
    const doppia = { nome: "Doppia", luci: [CINEMA.luci[0], CINEMA.luci[0]] };

    const risposta = await conToken(request(app).post("/api/scene")).send(
      doppia,
    );

    expect(risposta.status).toBe(400);
  });

  it("una scena senza luci dà 400", async () => {
    const risposta = await conToken(request(app).post("/api/scene")).send({
      nome: "Vuota",
      luci: [],
    });

    expect(risposta.status).toBe(400);
  });

  it("una luce che non esiste in casa dà 422 e non salva niente", async () => {
    const inventata = {
      nome: "Fantasma",
      luci: [{ entityId: "light.inventata", accesa: 1 }],
    };

    const risposta = await conToken(request(app).post("/api/scene")).send(
      inventata,
    );

    expect(risposta.status).toBe(422);
    expect(risposta.body.errore).toMatch(/light\.inventata/);
    expect(await prisma.scena.count()).toBe(0);
  });
});

describe("GET /api/scene", () => {
  it("elenca le scene con il numero di luci", async () => {
    await creaCinema();

    const risposta = await conToken(request(app).get("/api/scene"));

    expect(risposta.status).toBe(200);
    expect(risposta.body.scene).toEqual([
      {
        id: 1,
        nome: "Cinema",
        icona: "film",
        descrizione: null,
        numeroLuci: 2,
      },
    ]);
  });

  it("un id non numerico dà 400, uno inesistente 404", async () => {
    const nonNumerico = await conToken(request(app).get("/api/scene/abc"));
    const inesistente = await conToken(request(app).get("/api/scene/999"));

    expect(nonNumerico.status).toBe(400);
    expect(inesistente.status).toBe(404);
  });
});

describe("PATCH e DELETE /api/scene/:id", () => {
  it("modificare la descrizione non tocca le luci", async () => {
    const id = await creaCinema();

    const risposta = await conToken(
      request(app).patch(`/api/scene/${id}`),
    ).send({ descrizione: "Serata film" });

    expect(risposta.status).toBe(200);
    expect(risposta.body.descrizione).toBe("Serata film");
    expect(risposta.body.luci).toHaveLength(2);
  });

  it("una nuova lista di luci sostituisce quella vecchia", async () => {
    const id = await creaCinema();

    const risposta = await conToken(
      request(app).patch(`/api/scene/${id}`),
    ).send({
      luci: [{ entityId: "light.principale", accesa: 1, kelvin: 2700 }],
    });

    expect(risposta.body.luci).toEqual([
      {
        entityId: "light.principale",
        accesa: 1,
        luminosita: null,
        colore: null,
        kelvin: 2700,
      },
    ]);
    expect(await prisma.impostazioneLuce.count()).toBe(1);
  });

  it("eliminare una scena elimina anche le sue luci", async () => {
    const id = await creaCinema();

    const risposta = await conToken(request(app).delete(`/api/scene/${id}`));

    expect(risposta.status).toBe(204);
    expect(await prisma.scena.count()).toBe(0);
    expect(await prisma.impostazioneLuce.count()).toBe(0);
  });
});

describe("POST /api/scene/:id/attiva", () => {
  it("comanda ogni luce e scrive una sola riga nel registro", async () => {
    const id = await creaCinema();

    const risposta = await conToken(
      request(app).post(`/api/scene/${id}/attiva`),
    );

    expect(risposta.status).toBe(200);
    expect(risposta.body.risultati).toEqual([
      { entityId: "light.atmosfera", esito: "ok" },
      { entityId: "light.principale", esito: "ok" },
    ]);
    expect(ha.chiamaServizio).toHaveBeenCalledWith("light", "turn_on", {
      entity_id: "light.atmosfera",
      rgb_color: [0, 0, 255],
      brightness_pct: 20,
    });
    expect(ha.chiamaServizio).toHaveBeenCalledWith("light", "turn_off", {
      entity_id: "light.principale",
    });

    const righe = await prisma.attivita.findMany();
    expect(righe).toHaveLength(1);
    expect(righe[0]).toMatchObject({
      origine: "pannello",
      esito: "ok",
      descrizione: "Scena Cinema attivata: 2/2 luci",
    });
  });

  it("se una luce non risponde, le altre si accendono comunque", async () => {
    const id = await creaCinema();
    stati["light.principale"].state = "unavailable";

    const risposta = await conToken(
      request(app).post(`/api/scene/${id}/attiva`),
    );

    expect(risposta.status).toBe(200);
    expect(risposta.body.risultati).toEqual([
      { entityId: "light.atmosfera", esito: "ok" },
      {
        entityId: "light.principale",
        esito: "errore",
        errore: "Principale non è raggiungibile",
      },
    ]);

    const [riga] = await prisma.attivita.findMany();
    expect(riga.esito).toBe("errore");
    expect(riga.descrizione).toMatch(/1\/2 luci/);
  });

  it("se non risponde nessuna luce dà 502", async () => {
    const id = await creaCinema();
    stati["light.atmosfera"].state = "unavailable";
    stati["light.principale"].state = "unavailable";

    const risposta = await conToken(
      request(app).post(`/api/scene/${id}/attiva`),
    );

    expect(risposta.status).toBe(502);
  });
});
