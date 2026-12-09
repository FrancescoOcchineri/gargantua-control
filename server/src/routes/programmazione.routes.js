import { Router } from "express";
import {
  elenco,
  dettaglio,
  crea,
  modifica,
  elimina,
} from "../controllers/programmazione.controller.js";

const router = Router();

router.get("/", elenco);
router.post("/", crea);
router.get("/:id", dettaglio);
router.patch("/:id", modifica);
router.delete("/:id", elimina);

export default router;
