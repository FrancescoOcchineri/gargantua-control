import express from "express";
import helmet from "helmet";
import cors from "cors";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { nonTrovato } from "./middlewares/non-trovato.middleware.js";
import { gestoreErrori } from "./middlewares/errori.middleware.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINI }));
app.use(express.json({ limit: "10kb" }));
app.use("/api", routes);
app.use(nonTrovato);
app.use(gestoreErrori);

export default app;
