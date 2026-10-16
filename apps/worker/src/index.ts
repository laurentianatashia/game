import { logger } from "./logger.js";
import { connection } from "./queues.js";

async function main() {
  await connection.ping();
  logger.info("Threadwave worker connected to Redis. No jobs registered yet (Phase 0).");

  // Phase 1+ will register job workers here:
  // new Worker("briefDistribution", processBriefDistribution, { connection });
  // new Worker("postScheduled", processPostScheduled, { connection });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
