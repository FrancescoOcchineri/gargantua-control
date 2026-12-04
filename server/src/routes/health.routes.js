import { Router } from "express";
import { stato } from "../controllers/health.controller.js";

const router = Router();

router.get("/", stato);

export default router;
