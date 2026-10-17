import { Queue } from "bullmq";
import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

let _connection: IORedis | null = null;
let _queues: QueueMap | null = null;

interface QueueMap {
  draftGenerate: Queue;
  draftAdapt: Queue;
  sentimentAnalyze: Queue;
}

function getConnection(): IORedis {
  if (!_connection) {
    _connection = new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }
  return _connection;
}

export function getQueues(): QueueMap {
  if (!_queues) {
    const connection = getConnection();
    _queues = {
      draftGenerate: new Queue("draft.generate", { connection }),
      draftAdapt: new Queue("draft.adapt", { connection }),
      sentimentAnalyze: new Queue("sentiment.analyze", { connection }),
    };
  }
  return _queues;
}

export function getQueue<K extends keyof QueueMap>(name: K): QueueMap[K] {
  return getQueues()[name];
}

export function closeQueues() {
  if (_queues) {
    Object.values(_queues).forEach((q) => q.close());
    _queues = null;
  }
  if (_connection) {
    _connection.disconnect();
    _connection = null;
  }
}

export type QueueName = keyof QueueMap;
