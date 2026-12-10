import { z } from "zod";
import { campiPaginazione } from "./comuni.schema.js";

export const messaggioSchema = z.object({
  testo: z.string().trim().min(1).max(500),
});

export const cronologiaSchema = z.object({
  ...campiPaginazione,
});
