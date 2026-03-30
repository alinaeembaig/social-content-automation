import { Worker } from "bullmq";
import { getRedisConnection } from "@/lib/queue";
import { processContentBatch } from "@/server/services/content";
import { publishVariant } from "@/server/services/publishing";

const redisConnection = getRedisConnection();

const contentWorker = new Worker(
  "content-pipeline",
  async (job) => {
    if (job.name === "process-batch") {
      await processContentBatch(job.data.batchId);
    }
  },
  { connection: redisConnection }
);

const publishWorker = new Worker(
  "publish-pipeline",
  async (job) => {
    if (job.name === "publish-variant") {
      await publishVariant(job.data.variantId);
    }
  },
  { connection: redisConnection }
);

contentWorker.on("completed", (job) => {
  console.log(`Content job completed: ${job.id}`);
});

contentWorker.on("failed", (job, error) => {
  console.error(`Content job failed: ${job?.id}`, error);
});

publishWorker.on("completed", (job) => {
  console.log(`Publish job completed: ${job.id}`);
});

publishWorker.on("failed", (job, error) => {
  console.error(`Publish job failed: ${job?.id}`, error);
});

process.on("SIGINT", async () => {
  await Promise.all([contentWorker.close(), publishWorker.close(), redisConnection.quit()]);
  process.exit(0);
});
