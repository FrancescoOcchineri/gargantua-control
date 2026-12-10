import { z } from "zod";
import { credenzialiSchema } from "../schemas/auth.schema.js";
import { messaggioSchema, cronologiaSchema } from "../schemas/chat.schema.js";
import { modificheLuceSchema } from "../schemas/luce.schema.js";
import { scenaSchema, modificaScenaSchema } from "../schemas/scena.schema.js";
import {
  programmazioneSchema,
  modificaProgrammazioneSchema,
} from "../schemas/programmazione.schema.js";
import {
  filtriAttivitaSchema,
  ORIGINI,
  ESITI,
} from "../schemas/attivita.schema.js";

// Schema Zod -> JSON Schema, con le regole dell'input che il client deve mandare.
function daZod(schema) {
  const { $schema, ...json } = z.toJSONSchema(schema, { io: "input" });
  return json;
}

// Body JSON di una richiesta.
function corpo(schema) {
  return {
    required: true,
    content: { "application/json": { schema: daZod(schema) } },
  };
}

// Uno schema Zod di oggetto -> elenco di parametri ?nome=valore.
function parametriQuery(schema) {
  const json = daZod(schema);
  return Object.entries(json.properties).map(([nome, regole]) => ({
    name: nome,
    in: "query",
    required: json.required?.includes(nome) ?? false,
    schema: regole,
  }));
}

const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const errore = (nome) => ({ $ref: `#/components/responses/${nome}` });

function ok(descrizione, schema) {
  return {
    description: descrizione,
    content: { "application/json": { schema } },
  };
}

const VUOTA = { description: "Fatto, nessun contenuto" };
const PROTETTA = [{ bearerAuth: [] }];

const idNumerico = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer", minimum: 1 },
};

const idLuce = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "string", example: "light.atmosfera" },
};

const unoZero = {
  type: "integer",
  enum: [0, 1],
  description: "1 = sì, 0 = no",
};
const data = { type: "string", format: "date-time" };

// Il documento

export const documentoOpenApi = {
  openapi: "3.1.0",
  info: {
    title: "gargantua-control API",
    version: "1.0.0",
    description:
      "API del pannello domestico di TARS: chat con l'assistente, luci di Home Assistant, " +
      "scene, programmazioni a orario e registro delle attività.\n\n" +
      "Per provare le rotte protette: esegui **POST /auth/login**, copia il `token` e " +
      "incollalo in **Authorize**.",
  },
  servers: [{ url: "/api" }],
  tags: [
    { name: "Sistema" },
    { name: "Auth", description: "Accesso e utente corrente" },
    { name: "Chat", description: "Conversazione con TARS (Rasa)" },
    { name: "Luci", description: "Luci di Home Assistant" },
    { name: "Scene", description: "Insiemi di impostazioni delle luci" },
    { name: "Programmazioni", description: "Scene attivate a orario" },
    { name: "Attività", description: "Registro di quello che succede in casa" },
  ],

  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },

    schemas: {
      Errore: {
        type: "object",
        required: ["errore"],
        properties: {
          errore: { type: "string" },
          dettagli: {
            type: "array",
            description: "Presente solo per i dati non validi",
            items: {
              type: "object",
              properties: {
                campo: { type: "string" },
                messaggio: { type: "string" },
              },
            },
          },
        },
      },
      Utente: {
        type: "object",
        properties: {
          id: { type: "integer" },
          username: { type: "string" },
          ruolo: { type: "string", enum: ["admin", "utente"] },
        },
      },
      Messaggio: {
        type: "object",
        properties: {
          id: { type: "integer" },
          autore: { type: "string", enum: ["utente", "tars"] },
          testo: { type: "string" },
          createdAt: data,
        },
      },
      Luce: {
        type: "object",
        properties: {
          id: { type: "string", example: "light.atmosfera" },
          nome: { type: "string", example: "Atmosfera" },
          raggiungibile: unoZero,
          accesa: unoZero,
          luminosita: { type: "integer", minimum: 0, maximum: 100 },
          colore: { type: ["string", "null"], example: "#ff0000" },
          kelvin: { type: ["integer", "null"] },
          supporta: {
            type: "object",
            properties: {
              luminosita: unoZero,
              colore: unoZero,
              bianco: unoZero,
            },
          },
        },
      },
      ImpostazioneLuce: {
        type: "object",
        properties: {
          entityId: { type: "string" },
          accesa: unoZero,
          luminosita: { type: ["integer", "null"] },
          colore: { type: ["string", "null"] },
          kelvin: { type: ["integer", "null"] },
        },
      },
      Scena: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nome: { type: "string" },
          icona: { type: ["string", "null"] },
          descrizione: { type: ["string", "null"] },
          luci: { type: "array", items: ref("ImpostazioneLuce") },
          createdAt: data,
          updatedAt: data,
        },
      },
      SintesiScena: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nome: { type: "string" },
          icona: { type: ["string", "null"] },
          descrizione: { type: ["string", "null"] },
          numeroLuci: { type: "integer" },
        },
      },
      Attivazione: {
        type: "object",
        properties: {
          scena: {
            type: "object",
            properties: { id: { type: "integer" }, nome: { type: "string" } },
          },
          risultati: {
            type: "array",
            items: {
              type: "object",
              properties: {
                entityId: { type: "string" },
                esito: { type: "string", enum: ["ok", "errore"] },
                errore: {
                  type: "string",
                  description: "Solo se esito è errore",
                },
              },
            },
          },
        },
      },
      Programmazione: {
        type: "object",
        properties: {
          id: { type: "integer" },
          orario: { type: "string", example: "21:00" },
          giorni: {
            type: "array",
            items: { type: "string" },
            description: "Vuoto = tutti i giorni",
          },
          attiva: unoZero,
          ultimaEsecuzione: { type: ["string", "null"], format: "date-time" },
          scena: {
            type: "object",
            properties: { id: { type: "integer" }, nome: { type: "string" } },
          },
          createdAt: data,
          updatedAt: data,
        },
      },
      Attivita: {
        type: "object",
        properties: {
          id: { type: "integer" },
          origine: { type: "string", enum: ORIGINI },
          descrizione: { type: "string" },
          entityId: { type: ["string", "null"] },
          esito: { type: "string", enum: ESITI },
          utente: {
            anyOf: [
              {
                type: "object",
                properties: {
                  id: { type: "integer" },
                  username: { type: "string" },
                },
              },
              { type: "null" },
            ],
          },
          createdAt: data,
        },
      },
    },

    responses: {
      DatiNonValidi: ok("Dati non validi", ref("Errore")),
      NonAutenticato: ok("Token mancante, non valido o scaduto", ref("Errore")),
      NonTrovato: ok("Elemento non trovato", ref("Errore")),
      ServizioEsterno: ok(
        "Home Assistant o Rasa non raggiungibili (502) o lenti (504)",
        ref("Errore"),
      ),
    },
  },

  paths: {
    // Sistema
    "/health": {
      get: {
        tags: ["Sistema"],
        summary: "Stato del server",
        responses: {
          200: ok("Il server è attivo", {
            type: "object",
            properties: {
              stato: { type: "string" },
              uptimeSecondi: { type: "integer" },
            },
          }),
        },
      },
    },

    // Auth
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Accesso",
        description: "Dopo 10 tentativi falliti in 15 minuti risponde 429.",
        requestBody: corpo(credenzialiSchema),
        responses: {
          200: ok("Accesso riuscito", {
            type: "object",
            properties: { token: { type: "string" }, utente: ref("Utente") },
          }),
          400: errore("DatiNonValidi"),
          401: ok("Credenziali non valide", ref("Errore")),
          429: ok("Troppi tentativi", ref("Errore")),
        },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Utente corrente",
        security: PROTETTA,
        responses: {
          200: ok("L'utente del token", ref("Utente")),
          401: errore("NonAutenticato"),
        },
      },
    },

    // Chat
    "/chat": {
      post: {
        tags: ["Chat"],
        summary: "Manda un messaggio a TARS",
        security: PROTETTA,
        requestBody: corpo(messaggioSchema),
        responses: {
          201: ok("Il messaggio e le risposte di TARS", {
            type: "object",
            properties: {
              messaggi: { type: "array", items: ref("Messaggio") },
            },
          }),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          502: errore("ServizioEsterno"),
          504: errore("ServizioEsterno"),
        },
      },
      get: {
        tags: ["Chat"],
        summary: "Cronologia, dal più recente",
        description:
          "Per la pagina successiva passa come `prima` l'id più piccolo ricevuto.",
        security: PROTETTA,
        parameters: parametriQuery(cronologiaSchema),
        responses: {
          200: ok("Una pagina di messaggi", {
            type: "object",
            properties: {
              messaggi: { type: "array", items: ref("Messaggio") },
              altri: { type: "boolean" },
            },
          }),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
        },
      },
      delete: {
        tags: ["Chat"],
        summary: "Svuota la cronologia",
        security: PROTETTA,
        responses: { 204: VUOTA, 401: errore("NonAutenticato") },
      },
    },

    // Luci
    "/luci": {
      get: {
        tags: ["Luci"],
        summary: "Elenco delle luci",
        security: PROTETTA,
        responses: {
          200: ok("Le luci, in ordine alfabetico", {
            type: "object",
            properties: { luci: { type: "array", items: ref("Luce") } },
          }),
          401: errore("NonAutenticato"),
          502: errore("ServizioEsterno"),
        },
      },
    },
    "/luci/{id}": {
      get: {
        tags: ["Luci"],
        summary: "Una luce",
        security: PROTETTA,
        parameters: [idLuce],
        responses: {
          200: ok("La luce", ref("Luce")),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
          502: errore("ServizioEsterno"),
        },
      },
      patch: {
        tags: ["Luci"],
        summary: "Accende, spegne o regola una luce",
        description:
          "Almeno un campo. `colore` e `kelvin` non insieme. Con `accesa: 0` nessun altro campo. " +
          "Regolare una luce spenta la accende.",
        security: PROTETTA,
        parameters: [idLuce],
        requestBody: corpo(modificheLuceSchema),
        responses: {
          200: ok("Lo stato aggiornato della luce", ref("Luce")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
          409: ok("La luce non è raggiungibile", ref("Errore")),
          422: ok("La luce non supporta la modifica", ref("Errore")),
          502: errore("ServizioEsterno"),
        },
      },
    },

    // Scene
    "/scene": {
      get: {
        tags: ["Scene"],
        summary: "Elenco delle scene",
        security: PROTETTA,
        responses: {
          200: ok("Le scene, in ordine alfabetico", {
            type: "object",
            properties: {
              scene: { type: "array", items: ref("SintesiScena") },
            },
          }),
          401: errore("NonAutenticato"),
        },
      },
      post: {
        tags: ["Scene"],
        summary: "Crea una scena",
        description:
          "La stessa luce non può comparire due volte. Per ogni luce valgono le regole di PATCH /luci/{id}. " +
          "Le luci devono esistere in Home Assistant.",
        security: PROTETTA,
        requestBody: corpo(scenaSchema),
        responses: {
          201: ok("La scena creata", ref("Scena")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          409: ok("Esiste già una scena con questo nome", ref("Errore")),
          422: ok("Una o più luci non esistono", ref("Errore")),
        },
      },
    },
    "/scene/{id}": {
      get: {
        tags: ["Scene"],
        summary: "Una scena con le sue luci",
        security: PROTETTA,
        parameters: [idNumerico],
        responses: {
          200: ok("La scena", ref("Scena")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
        },
      },
      patch: {
        tags: ["Scene"],
        summary: "Modifica una scena",
        description:
          "Almeno un campo. Se c'è `luci`, sostituisce l'intero elenco.",
        security: PROTETTA,
        parameters: [idNumerico],
        requestBody: corpo(modificaScenaSchema),
        responses: {
          200: ok("La scena aggiornata", ref("Scena")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
          409: ok("Esiste già una scena con questo nome", ref("Errore")),
          422: ok("Una o più luci non esistono", ref("Errore")),
        },
      },
      delete: {
        tags: ["Scene"],
        summary: "Elimina una scena, con le sue luci e programmazioni",
        security: PROTETTA,
        parameters: [idNumerico],
        responses: {
          204: VUOTA,
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
        },
      },
    },
    "/scene/{id}/attiva": {
      post: {
        tags: ["Scene"],
        summary: "Attiva una scena",
        description:
          "Comanda tutte le luci in parallelo. Se alcune falliscono risponde comunque 200, " +
          "con l'esito luce per luce. Se falliscono tutte, 502.",
        security: PROTETTA,
        parameters: [idNumerico],
        responses: {
          200: ok("Esito luce per luce", ref("Attivazione")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
          502: errore("ServizioEsterno"),
        },
      },
    },

    // Programmazioni
    "/programmazioni": {
      get: {
        tags: ["Programmazioni"],
        summary: "Elenco, per orario",
        security: PROTETTA,
        responses: {
          200: ok("Le programmazioni", {
            type: "object",
            properties: {
              programmazioni: { type: "array", items: ref("Programmazione") },
            },
          }),
          401: errore("NonAutenticato"),
        },
      },
      post: {
        tags: ["Programmazioni"],
        summary: "Crea una programmazione",
        description:
          "Senza `giorni` vale tutti i giorni; senza `attiva` è attiva. Niente giorni ripetuti.",
        security: PROTETTA,
        requestBody: corpo(programmazioneSchema),
        responses: {
          201: ok("La programmazione creata", ref("Programmazione")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          422: ok("La scena non esiste", ref("Errore")),
        },
      },
    },
    "/programmazioni/{id}": {
      get: {
        tags: ["Programmazioni"],
        summary: "Una programmazione",
        security: PROTETTA,
        parameters: [idNumerico],
        responses: {
          200: ok("La programmazione", ref("Programmazione")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
        },
      },
      patch: {
        tags: ["Programmazioni"],
        summary: "Modifica una programmazione",
        description: "Almeno un campo. I campi non inviati restano com'erano.",
        security: PROTETTA,
        parameters: [idNumerico],
        requestBody: corpo(modificaProgrammazioneSchema),
        responses: {
          200: ok("La programmazione aggiornata", ref("Programmazione")),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
          422: ok("La scena non esiste", ref("Errore")),
        },
      },
      delete: {
        tags: ["Programmazioni"],
        summary: "Elimina una programmazione",
        security: PROTETTA,
        parameters: [idNumerico],
        responses: {
          204: VUOTA,
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
          404: errore("NonTrovato"),
        },
      },
    },

    // Attività
    "/attivita": {
      get: {
        tags: ["Attività"],
        summary: "Registro, dal più recente",
        security: PROTETTA,
        parameters: parametriQuery(filtriAttivitaSchema),
        responses: {
          200: ok("Una pagina del registro", {
            type: "object",
            properties: {
              attivita: { type: "array", items: ref("Attivita") },
              altri: { type: "boolean" },
            },
          }),
          400: errore("DatiNonValidi"),
          401: errore("NonAutenticato"),
        },
      },
      delete: {
        tags: ["Attività"],
        summary: "Svuota il registro (solo admin)",
        security: PROTETTA,
        responses: {
          204: VUOTA,
          401: errore("NonAutenticato"),
          403: ok("Serve il ruolo admin", ref("Errore")),
        },
      },
    },
  },
};
