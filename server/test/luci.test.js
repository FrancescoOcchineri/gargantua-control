import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/db/prisma.js";
import * as ha from "../src/services/ha.service.js";
import { ErroreApp } from "../src/errors/errore-app.js";
import { svuotaDatabase, creaUtente, tokenPer } from "./helpers.js";

// Home Assistant finto: nessuna luce vera viene toccata.
vi.mock("../src/services/ha.service.js");

function atmosfera(modifiche = {}) {
  return {
    entity_id: "light.atmosfera",
    state: "on",
    attributes: {
      friendly_name: "Atmosfera",
      brightness: 128,
      color_mode: "hs",
      rgb_color: [255, 0, 0],
      supported_color_modes: ["color_temp", "hs"],
      min_color_temp_kelvin: 2000,
      max_color_temp_kelvin: 6500,
    },
    ...modifiche,
  };
}

function corridoio() {
  return {
    entity_id: "light.corridoio",
    state: "off",
    attributes: {
      friendly_name: "Corridoio",
      supported_color_modes: ["onoff"],
    },
  };
}

let token;
let utente;

beforeEach(async () => {
  vi.resetAllMocks();
  await svuotaDatabase();
  utente = await creaUtente();
  token = tokenPer(utente);
});

describe("GET /api/luci", () => {
  it("traduce gli stati di Home Assistant nel formato di gargantua", async () => {
    ha.leggiStati.mockResolvedValue([
      corridoio(),
      atmosfera(),
      { entity_id: "sensor.temperatura", state: "21", attributes: {} },
    ]);

    const risposta = await request(app)
      .get("/api/luci")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(200);
    expect(risposta.body.luci).toEqual([
      {
        id: "light.atmosfera",
        nome: "Atmosfera",
        raggiungibile: 1,
        accesa: 1,
        luminosita: 50,
        colore: "#ff0000",
        kelvin: null,
        supporta: { luminosita: 1, colore: 1, bianco: 1 },
      },
      {
        id: "light.corridoio",
        nome: "Corridoio",
        raggiungibile: 1,
        accesa: 0,
        luminosita: 0,
        colore: null,
        kelvin: null,
        supporta: { luminosita: 0, colore: 0, bianco: 0 },
      },
    ]);
  });

  it("se Home Assistant non risponde restituisce 502", async () => {
    ha.leggiStati.mockRejectedValue(
      new ErroreApp(502, "Home Assistant non è raggiungibile"),
    );

    const risposta = await request(app)
      .get("/api/luci")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(502);
  });
});

describe("GET /api/luci/:id", () => {
  it("un'entità che non è una luce dà 404 senza chiedere niente a Home Assistant", async () => {
    const risposta = await request(app)
      .get("/api/luci/sensor.temperatura")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(404);
    expect(ha.leggiStato).not.toHaveBeenCalled();
  });

  it("una luce che Home Assistant non conosce dà 404", async () => {
    ha.leggiStato.mockResolvedValue(null);

    const risposta = await request(app)
      .get("/api/luci/light.inventata")
      .set("Authorization", `Bearer ${token}`);

    expect(risposta.status).toBe(404);
  });
});

describe("PATCH /api/luci/:id", () => {
  it("manda a Home Assistant colore e luminosità convertiti", async () => {
    ha.leggiStato.mockResolvedValue(atmosfera());
    ha.chiamaServizio.mockResolvedValue([
      atmosfera({
        attributes: {
          ...atmosfera().attributes,
          rgb_color: [0, 255, 0],
          brightness: 77,
        },
      }),
    ]);

    const risposta = await request(app)
      .patch("/api/luci/light.atmosfera")
      .set("Authorization", `Bearer ${token}`)
      .send({ colore: "#00FF00", luminosita: 30 });

    expect(ha.chiamaServizio).toHaveBeenCalledWith("light", "turn_on", {
      entity_id: "light.atmosfera",
      rgb_color: [0, 255, 0],
      brightness_pct: 30,
    });
    expect(risposta.status).toBe(200);
    expect(risposta.body).toMatchObject({ colore: "#00ff00", luminosita: 30 });
  });

  it("riporta i kelvin nei limiti della lampadina", async () => {
    ha.leggiStato.mockResolvedValue(atmosfera());
    ha.chiamaServizio.mockResolvedValue([]);

    await request(app)
      .patch("/api/luci/light.atmosfera")
      .set("Authorization", `Bearer ${token}`)
      .send({ kelvin: 9000 });

    expect(ha.chiamaServizio).toHaveBeenCalledWith("light", "turn_on", {
      entity_id: "light.atmosfera",
      color_temp_kelvin: 6500,
    });
  });

  it("un colore su una luce che non lo supporta dà 422 senza comandare niente", async () => {
    ha.leggiStato.mockResolvedValue(corridoio());

    const risposta = await request(app)
      .patch("/api/luci/light.corridoio")
      .set("Authorization", `Bearer ${token}`)
      .send({ colore: "#ff0000" });

    expect(risposta.status).toBe(422);
    expect(ha.chiamaServizio).not.toHaveBeenCalled();
  });

  it("registra il comando nel registro attività", async () => {
    ha.leggiStato.mockResolvedValue(atmosfera());
    ha.chiamaServizio.mockResolvedValue([]);

    await request(app)
      .patch("/api/luci/light.atmosfera")
      .set("Authorization", `Bearer ${token}`)
      .send({ accesa: 0 });

    const righe = await prisma.attivita.findMany();
    expect(righe).toHaveLength(1);
    expect(righe[0]).toMatchObject({
      origine: "pannello",
      descrizione: "Atmosfera spenta",
      entityId: "light.atmosfera",
      esito: "ok",
      utenteId: utente.id,
    });
  });

  it("una luce scollegata dà 409 e il fallimento finisce nel registro", async () => {
    ha.leggiStato.mockResolvedValue(atmosfera({ state: "unavailable" }));

    const risposta = await request(app)
      .patch("/api/luci/light.atmosfera")
      .set("Authorization", `Bearer ${token}`)
      .send({ accesa: 1 });

    expect(risposta.status).toBe(409);
    const [riga] = await prisma.attivita.findMany();
    expect(riga.esito).toBe("errore");
    expect(riga.descrizione).toMatch(/non è raggiungibile/);
  });
});
