import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.PORT, () => {
  console.log(
    `Server in ascolto su http://localhost:${env.PORT} (${env.NODE_ENV})`,
  );
});
