import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/db/prisma.js";
import * as scenaService from "../src/services/scena.service.js";
import { eseguiDovute } from "../src/services/programmazione.service.js";
import { svuotaDatabase, creaUtente, tokenPer } from "./helpers.js";

vi.mock("../src/services/scena.service.js");

// Date in UTC. A dicembre l'Italia e' UTC+1.
const VENERDI_21_00 = new Date("2026-12-04T20:00:10Z"); // venerdi' 21:00:10
const VENERDI_21_00_DOPO = new Date("2026-12-04T20:00:40Z"); // stesso minuto, 30 s dopo
const SABATO_21_00 = new Date("2026-12-05T20:00:10Z"); // sabato 21:00:10

let token;
let scena;

const conToken = (richiesta) =>
  richiesta.set("Authorization", `Bearer ${token}`);

function creaProgrammazione(dati) {
  return prisma.programmazione.create({
    data: { scenaId: scena.id, orario: "21:00", ...dati },
  });
}

beforeEach(async () => {
  vi.resetAllMocks();
  await svuotaDatabase();
  token = tokenPer(await creaUtente());

  scena = await prisma.scena.create({
    data: {
      nome: "Cinema",
      luci: { create: [{ entityId: "light.atmosfera", accesa: 1 }] },
    },
  });

  scenaService.attivaScena.mockResolvedValue({
    scena: { id: scena.id, nome: "Cinema" },
    risultati: [{ entityId: "light.atmosfera", esito: "ok" }],
  });
});

describe("API /api/programmazioni", () => {
  it("crea una programmazione con il nome della scena e i valori predefiniti", async () => {
    const risposta = await conToken(
      request(app).post("/api/programmazioni"),
    ).send({
      scenaId: scena.id,
      orario: "21:00",
    });

    expect(risposta.status).toBe(201);
    expect(risposta.body).toMatchObject({
      orario: "21:00",
      giorni: [],
      attiva: 1,
      ultimaEsecuzione: null,
      scena: { id: scena.id, nome: "Cinema" },
    });
  });

  it.each([
    ["un orario impossibile", { orario: "25:00" }],
    ["un orario senza lo zero", { orario: "9:00" }],
    ["un giorno ripetuto", { giorni: ["ven", "ven"] }],
    ["un giorno sconosciuto", { giorni: ["venerdi"] }],
  ])("rifiuta %s con 400", async (_descrizione, campi) => {
    const risposta = await conToken(
      request(app).post("/api/programmazioni"),
    ).send({
      scenaId: scena.id,
      orario: "21:00",
      ...campi,
    });

    expect(risposta.status).toBe(400);
  });

  it("una scena inesistente dà 422", async () => {
    const risposta = await conToken(
      request(app).post("/api/programmazioni"),
    ).send({
      scenaId: 999,
      orario: "21:00",
    });

    expect(risposta.status).toBe(422);
  });

  it("modificare solo l'orario non cambia giorni e stato", async () => {
    const programmazione = await creaProgrammazione({
      giorni: ["ven", "sab"],
      attiva: 0,
    });

    const risposta = await conToken(
      request(app).patch(`/api/programmazioni/${programmazione.id}`),
    ).send({
      orario: "22:00",
    });

    expect(risposta.status).toBe(200);
    expect(risposta.body).toMatchObject({
      orario: "22:00",
      giorni: ["ven", "sab"],
      attiva: 0,
    });
  });
});

describe("eseguiDovute", () => {
  it("attiva la scena all'orario e nel giorno giusti", async () => {
    await creaProgrammazione({ giorni: ["ven"] });

    await eseguiDovute(VENERDI_21_00);

    expect(scenaService.attivaScena).toHaveBeenCalledTimes(1);
    expect(scenaService.attivaScena).toHaveBeenCalledWith(scena.id, {
      origine: "programmazione",
    });
  });

  it("due controlli nello stesso minuto eseguono la scena una sola volta", async () => {
    const programmazione = await creaProgrammazione({});

    await eseguiDovute(VENERDI_21_00);
    await eseguiDovute(VENERDI_21_00_DOPO);

    expect(scenaService.attivaScena).toHaveBeenCalledTimes(1);
    const aggiornata = await prisma.programmazione.findUnique({
      where: { id: programmazione.id },
    });
    expect(aggiornata.ultimaEsecuzione).toEqual(VENERDI_21_00);
  });

  it("il giorno dopo, alla stessa ora, la esegue di nuovo", async () => {
    await creaProgrammazione({});

    await eseguiDovute(VENERDI_21_00);
    await eseguiDovute(SABATO_21_00);

    expect(scenaService.attivaScena).toHaveBeenCalledTimes(2);
  });

  it("non la esegue in un giorno non previsto", async () => {
    await creaProgrammazione({ giorni: ["sab"] });

    await eseguiDovute(VENERDI_21_00);

    expect(scenaService.attivaScena).not.toHaveBeenCalled();
  });

  it("non esegue una programmazione disattivata", async () => {
    await creaProgrammazione({ attiva: 0 });

    await eseguiDovute(VENERDI_21_00);

    expect(scenaService.attivaScena).not.toHaveBeenCalled();
  });

  it("usa l'ora italiana, anche quando in UTC è ancora il giorno prima", async () => {
    await creaProgrammazione({ orario: "00:30", giorni: ["sab"] });

    // In UTC e' venerdi' 23:30, in Italia sabato 00:30.
    await eseguiDovute(new Date("2026-12-04T23:30:00Z"));

    expect(scenaService.attivaScena).toHaveBeenCalledTimes(1);
  });

  it("se una programmazione fallisce, le altre vengono eseguite comunque", async () => {
    const seconda = await prisma.scena.create({
      data: {
        nome: "Notte",
        luci: { create: [{ entityId: "light.principale", accesa: 0 }] },
      },
    });
    await creaProgrammazione({});
    await creaProgrammazione({ scenaId: seconda.id });

    const silenzioso = vi.spyOn(console, "error").mockImplementation(() => {});
    scenaService.attivaScena.mockRejectedValueOnce(
      new Error("guasto simulato"),
    );

    await eseguiDovute(VENERDI_21_00);

    expect(scenaService.attivaScena).toHaveBeenCalledTimes(2);
    expect(silenzioso).toHaveBeenCalledTimes(1);
    silenzioso.mockRestore();
  });
});
