import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { logger } from "./logger.js";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export { connection, Worker, Job, logger };
