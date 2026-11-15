import { Queue, Worker, QueueEvents } from "bullmq";
import IORedis from "ioredis";

export const MONITORING_QUEUE_NAME = "uptimex-monitoring-checks";
export const NOTIFICATION_QUEUE_NAME = "uptimex-notifications";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

// Redis client configuration
export function getRedisConnection(): IORedis {
  return new IORedis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 3000);
      return delay;
    },
  });
}

// Queue singletons
declare global {
  // eslint-disable-next-line no-var
  var globalMonitoringQueue: Queue | undefined;
  // eslint-disable-next-line no-var
  var globalNotificationQueue: Queue | undefined;
}

export function getMonitoringQueue(): Queue {
  if (globalThis.globalMonitoringQueue) {
    return globalThis.globalMonitoringQueue;
  }

  const connection = getRedisConnection();
  const queue = new Queue(MONITORING_QUEUE_NAME, {
    connection,
    defaultJobOptions: {
      removeOnComplete: { count: 1000, age: 3600 },
      removeOnFail: { count: 500, age: 7200 },
      attempts: 2,
      backoff: {
        type: "exponential",
        delay: 3000,
      },
    },
  });

  if (process.env.NODE_ENV !== "production") {
    globalThis.globalMonitoringQueue = queue;
  }

  return queue;
}

export function getNotificationQueue(): Queue {
  if (globalThis.globalNotificationQueue) {
    return globalThis.globalNotificationQueue;
  }

  const connection = getRedisConnection();
  const queue = new Queue(NOTIFICATION_QUEUE_NAME, {
    connection,
    defaultJobOptions: {
      removeOnComplete: { count: 1000, age: 3600 },
      removeOnFail: { count: 500, age: 7200 },
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
    },
  });

  if (process.env.NODE_ENV !== "production") {
    globalThis.globalNotificationQueue = queue;
  }

  return queue;
}
