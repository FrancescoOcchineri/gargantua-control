import { Router } from "express";
import healthRoutes from "./health.routes.js";
import authRoutes from "./auth.routes.js";
import { richiediAuth } from "../middlewares/auth.middleware.js";
import chatRoutes from "./chat.routes.js";
import luceRoutes from "./luce.routes.js";
import scenaRoutes from "./scena.routes.js";
import programmazioneRoutes from "./programmazione.routes.js";
import attivitaRoutes from "./attivita.routes.js";

const router = Router();

// Pubbliche
router.use("/health", healthRoutes);
router.use("/auth", authRoutes);

// Need Login
router.use(richiediAuth);
router.use("/chat", chatRoutes);
router.use("/luci", luceRoutes);
router.use("/scene", scenaRoutes);
router.use("/programmazioni", programmazioneRoutes);
router.use("/attivita", attivitaRoutes);

export default router;
