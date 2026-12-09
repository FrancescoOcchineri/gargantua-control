import { Router } from "express";
import { login, me } from "../controllers/auth.controller.js";
import { richiediAuth } from "../middlewares/auth.middleware.js";
import { limiteLogin } from "../middlewares/limite-login.middleware.js";

const router = Router();

router.post("/login", limiteLogin, login);
router.get("/me", richiediAuth, me);

export default router;
