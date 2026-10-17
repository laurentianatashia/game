import { Worker } from "bullmq";
import { logger } from "./logger.js";
import { connection } from "./queues.js";
import { processDraftGenerate, DraftGenerateJobData } from "./jobs/draft-generate.js";
import { processDraftAdapt, DraftAdaptJobData } from "./jobs/draft-adapt.js";
import { processSentimentAnalyze, SentimentAnalyzeJobData } from "./jobs/sentiment-analyze.js";

async function main() {
  await connection.ping();
  logger.info("Threadwave worker starting...");

  new Worker<DraftGenerateJobData>(
    "draft.generate",
    async (job) => processDraftGenerate(job),
    { connection, concurrency: 5 }
  );

  new Worker<DraftAdaptJobData>(
    "draft.adapt",
    async (job) => processDraftAdapt(job),
    { connection, concurrency: 5 }
  );

  new Worker<SentimentAnalyzeJobData>(
    "sentiment.analyze",
    async (job) => processSentimentAnalyze(job),
    { connection, concurrency: 10 }
  );

  logger.info("All workers registered. Waiting for jobs.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
