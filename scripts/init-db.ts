import { readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });
config({ path: ".env" });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Put it in .env.local");
  process.exit(1);
}

const sqlText = readFileSync(join(process.cwd(), "lib/schema.sql"), "utf8");
const db = neon(url);

async function main() {
  const stmts = sqlText
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const s of stmts) {
    process.stdout.write(`→ ${s.split("\n")[0].slice(0, 80)}\n`);
    await db(s + ";");
  }
  console.log("✓ schema applied");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
