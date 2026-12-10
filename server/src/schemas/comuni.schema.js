import { z } from "zod";

export const idParametriSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const campiPaginazione = {
  limite: z.coerce.number().int().min(1).max(100).default(30),
  prima: z.coerce.number().int().positive().optional(),
};
