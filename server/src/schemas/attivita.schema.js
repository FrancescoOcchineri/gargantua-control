import { z } from "zod";
import { campiPaginazione } from "./comuni.schema.js";

export const ORIGINI = ["pannello", "programmazione", "chat", "voce"];
export const ESITI = ["ok", "errore"];

export const filtriAttivitaSchema = z.object({
  ...campiPaginazione,
  origine: z.enum(ORIGINI).optional(),
  esito: z.enum(ESITI).optional(),
});
