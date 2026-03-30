# Social Content Automation

Phase-1 MVP for multi-platform social media video adaptation, review, and scheduling.

## Stack

- Next.js 14 + React + TypeScript
- PostgreSQL + Prisma
- Redis + BullMQ workers
- `ffmpeg-static` / FFmpeg for video processing
- Local disk storage for uploads and processed assets

## Local setup

1. Copy `.env.example` to `.env`.
2. Start Postgres and Redis:

```bash
docker compose up -d
```

3. Install dependencies:

```bash
npm install
```

4. Run migrations and seed:

```bash
npm run db:migrate
npm run db:seed
```

5. Start the app and worker:

```bash
npm run dev
npm run worker
```

## Notes

- OpenAI integration is implemented behind a provider abstraction. Add `OPENAI_API_KEY` later to enable real generation.
- Social platform publishing is structured through platform adapters because each network has different API rules and app review requirements.
- Local storage is used for this version instead of AWS/S3.

