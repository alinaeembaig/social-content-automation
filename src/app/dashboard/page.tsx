import { redirect } from "next/navigation";
import { BatchCard } from "@/components/batch-card";
import { StatCard } from "@/components/stat-card";
import { UploadForm } from "@/components/upload-form";
import { getSession } from "@/lib/auth/session";
import { titleCase } from "@/lib/utils";
import { getDashboardData } from "@/server/services/dashboard";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const data = await getDashboardData();

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-10">
      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tide">Dashboard</p>
            <h1 className="mt-2 text-4xl font-semibold text-slate-950">Multi-platform content operations</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
              Connected accounts, processing queue, review-ready variants, and schedule controls in one workspace.
            </p>
          </div>

          <form action="/api/auth/logout" method="post">
            <button className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
              Sign out
            </button>
          </form>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Content batches" value={data.stats.totalBatches} detail="Total uploads in the workspace." />
          <StatCard label="Ready for approval" value={data.stats.readyForApproval} detail="Variants waiting for manual sign-off." />
          <StatCard label="Scheduled" value={data.stats.scheduled} detail="Batches with queued publishing jobs." />
          <StatCard label="Connected accounts" value={data.stats.connectedAccounts} detail="Active social platform connections." />
        </section>

        <UploadForm />

        <section className="grid gap-4 lg:grid-cols-[0.9fr,1.1fr]">
          <div className="rounded-[2rem] border border-slate-200/70 bg-white/90 p-6 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tide">Social connections</p>
            <div className="mt-6 grid gap-4">
              {data.connections.map((connection) => (
                <article key={connection.id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{connection.accountLabel}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{connection.platform}</p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
                      {titleCase(connection.status)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-slate-200/70 bg-white/90 p-6 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tide">Pipeline activity</p>
            <div className="mt-6 grid gap-5">
              {data.batches.map((batch) => (
                <BatchCard key={batch.id} batch={batch} />
              ))}
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}

