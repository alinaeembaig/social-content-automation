import { Queue } from "bullmq";
import Redis from "ioredis";
import { env } from "@/env";

let connection: Redis | null = null;
let contentQueue: Queue | null = null;
let publishQueue: Queue | null = null;

export function getRedisConnection() {
  if (!connection) {
    connection = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: null,
      lazyConnect: true
    });
  }

  return connection;
}

export function getContentQueue() {
  if (!contentQueue) {
    contentQueue = new Queue("content-pipeline", { connection: getRedisConnection() });
  }

  return contentQueue;
}

export function getPublishQueue() {
  if (!publishQueue) {
    publishQueue = new Queue("publish-pipeline", { connection: getRedisConnection() });
  }

  return publishQueue;
}
