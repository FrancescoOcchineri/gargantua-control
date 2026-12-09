import { Router } from "express";
import { elenco, svuota } from "../controllers/attivita.controller.js";
import { richiediRuolo } from "../middlewares/ruolo.middleware.js";

const router = Router();

router.get("/", elenco);
router.delete("/", richiediRuolo("admin"), svuota);

export default router;
