import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().min(1),
    DIRECT_URL: z.string().min(1),
    REDIS_URL: z.string().min(1),
    APP_URL: z.string().url(),
    APP_NAME: z.string().min(1),
    AUTH_SECRET: z.string().min(16),
    OPENAI_API_KEY: z.string().optional(),
    OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
    STORAGE_ROOT: z.string().default("./uploads"),
    MAX_UPLOAD_SIZE_MB: z.coerce.number().default(250),
    FFMPEG_PATH: z.string().optional(),
    CRON_POLL_SECONDS: z.coerce.number().default(30)
  },
  client: {},
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    DIRECT_URL: process.env.DIRECT_URL,
    REDIS_URL: process.env.REDIS_URL,
    APP_URL: process.env.APP_URL,
    APP_NAME: process.env.APP_NAME,
    AUTH_SECRET: process.env.AUTH_SECRET,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL: process.env.OPENAI_MODEL,
    STORAGE_ROOT: process.env.STORAGE_ROOT,
    MAX_UPLOAD_SIZE_MB: process.env.MAX_UPLOAD_SIZE_MB,
    FFMPEG_PATH: process.env.FFMPEG_PATH,
    CRON_POLL_SECONDS: process.env.CRON_POLL_SECONDS
  }
});

