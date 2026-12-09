import { Router } from "express";
import {
  elenco,
  dettaglio,
  crea,
  modifica,
  elimina,
  attiva,
} from "../controllers/scena.controller.js";

const router = Router();

router.get("/", elenco);
router.post("/", crea);
router.get("/:id", dettaglio);
router.patch("/:id", modifica);
router.delete("/:id", elimina);
router.post("/:id/attiva", attiva);

export default router;
