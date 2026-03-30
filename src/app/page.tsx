import Link from "next/link";
import { getSession } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getSession();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-12">
      <section className="grid gap-10 lg:grid-cols-[1.2fr,0.8fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-tide">Phase 1 MVP</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-tight text-slate-950 md:text-6xl">
            One upload. Platform-ready video variants, captions, approvals, and scheduling.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Built for creators, agencies, and brands that want an operational dashboard instead of juggling six native
            publishing flows.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={session ? "/dashboard" : "/login"}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
            >
              {session ? "Open dashboard" : "Sign in"}
            </Link>
            <Link href="/register" className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700">
              Create operator account
            </Link>
          </div>
        </div>

        <div className="rounded-[2.5rem] border border-white/60 bg-slate-950 p-8 text-white shadow-soft">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-300">Included now</p>
          <ul className="mt-6 grid gap-4 text-sm leading-6 text-white/80">
            <li>Video upload with local storage and queued processing</li>
            <li>Per-platform variants for Facebook, Instagram, YouTube, TikTok, Snapchat, and LinkedIn</li>
            <li>AI caption and hashtag generation with fallback behavior until API keys are added</li>
            <li>Manual approval workflow and schedule queueing</li>
            <li>Prisma schema, Dockerized Postgres/Redis, and worker runtime</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

