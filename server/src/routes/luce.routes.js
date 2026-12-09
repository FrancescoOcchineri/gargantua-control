import { Router } from "express";
import { elenco, dettaglio, modifica } from "../controllers/luce.controller.js";

const router = Router();

router.get("/", elenco);
router.get("/:id", dettaglio);
router.patch("/:id", modifica);

export default router;
