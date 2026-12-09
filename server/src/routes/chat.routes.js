import { Router } from "express";
import { invia, cronologia, svuota } from "../controllers/chat.controller.js";

const router = Router();

router.post("/", invia);
router.get("/", cronologia);
router.delete("/", svuota);

export default router;
