import { execSync } from "node:child_process";

export default function setup() {
  const nomeDatabase = new URL(process.env.DATABASE_URL).pathname.slice(1);
  if (!nomeDatabase.endsWith("_test")) {
    throw new Error(
      `I test vanno eseguiti su un database di test, non su "${nomeDatabase}"`,
    );
  }

  execSync("npx prisma migrate deploy", { stdio: "inherit" });
}
