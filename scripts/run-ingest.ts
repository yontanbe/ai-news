import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { runIngest } from "../lib/ingest";

async function main() {
  const stats = await runIngest();
  console.log(JSON.stringify(stats, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
