import { Queue } from "bullmq";
import IORedis from "ioredis";

const connection = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const queues = {
  // Phase 0: empty. Phase 1 will add: briefDistribution, postScheduled, contentModeration
} as const;

export type QueueName = keyof typeof queues;

export function getQueue(name: QueueName): Queue {
  return queues[name] as Queue;
}

export { connection };
