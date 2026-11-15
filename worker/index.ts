import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import { getRedisConnection, MONITORING_QUEUE_NAME } from "@/lib/redis/bull";
import { processMonitoringCheck } from "./processors/check.processor";
import { MonitoringScheduler } from "./scheduler";

const concurrency = parseInt(process.env.WORKER_CONCURRENCY || "10", 10);

console.log("==================================================");
console.log("       UPTIMEX MONITORING WORKER SERVICE          ");
console.log("==================================================");
console.log(`[Worker] Initializing with concurrency: ${concurrency}`);

const redisConnection = getRedisConnection();

const worker = new Worker(
  MONITORING_QUEUE_NAME,
  async (job) => {
    return processMonitoringCheck(job);
  },
  {
    connection: redisConnection,
    concurrency,
  }
);

worker.on("ready", () => {
  console.log(`[Worker] Connected to Redis and ready to process jobs on '${MONITORING_QUEUE_NAME}'`);
});

worker.on("completed", (job) => {
  console.log(`[Worker] Job ${job.id} completed for website: ${job.data.websiteId}`);
});

worker.on("failed", (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed with error:`, err.message);
});

worker.on("error", (err) => {
  console.error("[Worker] Internal Worker Error:", err.message);
});

// Start scheduler
const scheduler = new MonitoringScheduler();
scheduler.start(10000); // Check every 10 seconds

// Graceful shutdown handling
const shutdown = async (signal: string) => {
  console.log(`\n[Worker] Received ${signal}. Gracefully terminating...`);
  scheduler.stop();
  await worker.close();
  await redisConnection.quit();
  console.log("[Worker] Shutdown complete. Goodbye.");
  process.exit(0);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
