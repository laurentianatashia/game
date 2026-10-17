import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { logger } from "./logger.js";
import { processDraftGenerate, DraftGenerateJobData } from "./jobs/draft-generate.js";
import { processDraftAdapt, DraftAdaptJobData } from "./jobs/draft-adapt.js";
import { processSentimentAnalyze, SentimentAnalyzeJobData } from "./jobs/sentiment-analyze.js";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const queues = {
  draftGenerate: new Queue("draft.generate", { connection }),
  draftAdapt: new Queue("draft.adapt", { connection }),
  sentimentAnalyze: new Queue("sentiment.analyze", { connection }),
} as const;

export type QueueName = keyof typeof queues;

export function getQueue(name: QueueName): Queue {
  return queues[name] as Queue;
}

export { connection, Worker, Job, logger };
export type { DraftGenerateJobData, DraftAdaptJobData, SentimentAnalyzeJobData };
