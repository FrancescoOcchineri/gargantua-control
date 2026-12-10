import express from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { fileURLToPath } from "node:url";
import routes from "./routes/index.js";
import { env } from "./config/env.js";
import { documentoOpenApi } from "./docs/openapi.js";
import { nonTrovato } from "./middlewares/non-trovato.middleware.js";
import { gestoreErrori } from "./middlewares/errori.middleware.js";

const cartellaPubblica = fileURLToPath(new URL("../public", import.meta.url));
const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINI }));
app.use(express.json({ limit: "10kb" }));

// Pagina di benvenuto
app.use(express.static(cartellaPubblica));

// Documentazione
app.get("/api/docs/openapi.json", (req, res) => res.json(documentoOpenApi));
app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(documentoOpenApi, {
    customSiteTitle: "gargantua-control API",
    swaggerOptions: { persistAuthorization: true },
  }),
);

app.use("/api", routes);
app.use(nonTrovato);
app.use(gestoreErrori);

export default app;
