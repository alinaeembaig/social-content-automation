"use client";

import { FormEvent, useState } from "react";
import { BatchStatus, PlatformVariant, SocialPlatform } from "@prisma/client";
import { format } from "date-fns";
import { PlatformBadge } from "@/components/platform-badge";
import { formatBytes, titleCase } from "@/lib/utils";

type BatchCardProps = {
  batch: {
    id: string;
    title: string;
    baseDescription: string;
    status: BatchStatus;
    scheduledFor: Date | null;
    createdAt: Date;
    originalAsset: {
      originalName: string;
      fileSizeBytes: number;
      durationSec: number | null;
    } | null;
    variants: PlatformVariant[];
  };
};

export function BatchCard({ batch }: BatchCardProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [pendingVariantId, setPendingVariantId] = useState<string | null>(null);
  const [schedulePending, setSchedulePending] = useState(false);

  async function approveVariant(event: FormEvent<HTMLFormElement>, variantId: string, approved: boolean) {
    event.preventDefault();
    setPendingVariantId(variantId);
    setMessage(null);
    const formData = new FormData(event.currentTarget);

    const response = await fetch(`/api/batches/${batch.id}/variants/${variantId}/approval`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        approved,
        caption: formData.get("caption"),
        hashtags: String(formData.get("hashtags") ?? "")
          .split(/\s+/)
          .filter(Boolean)
      })
    });

    const payload = await response.json();
    setPendingVariantId(null);

    if (!response.ok) {
      setMessage(payload.error ?? "Approval update failed");
      return;
    }

    window.location.reload();
  }

  async function scheduleBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSchedulePending(true);
    setMessage(null);
    const formData = new FormData(event.currentTarget);

    const response = await fetch(`/api/batches/${batch.id}/schedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scheduledFor: formData.get("scheduledFor") })
    });

    const payload = await response.json();
    setSchedulePending(false);

    if (!response.ok) {
      setMessage(payload.error ?? "Scheduling failed");
      return;
    }

    setMessage("Batch scheduled. Worker jobs have been queued.");
    window.location.reload();
  }

  return (
    <article className="rounded-[2rem] border border-slate-200/70 bg-white/95 p-6 shadow-soft">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold text-slate-950">{batch.title}</h3>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
              {titleCase(batch.status)}
            </span>
          </div>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{batch.baseDescription}</p>
          <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-500">
            <span>Created {format(new Date(batch.createdAt), "MMM d, yyyy h:mm a")}</span>
            {batch.originalAsset ? <span>{formatBytes(batch.originalAsset.fileSizeBytes)}</span> : null}
            {batch.originalAsset?.durationSec ? <span>{batch.originalAsset.durationSec}s</span> : null}
            {batch.scheduledFor ? <span>Scheduled {format(new Date(batch.scheduledFor), "MMM d, yyyy h:mm a")}</span> : null}
          </div>
        </div>

        <form onSubmit={scheduleBatch} className="grid min-w-[260px] gap-3 rounded-[1.5rem] bg-slate-950 p-4 text-white">
          <label className="grid gap-2 text-sm">
            <span>Schedule approved variants</span>
            <input
              type="datetime-local"
              name="scheduledFor"
              required
              className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={schedulePending}
            className="rounded-xl bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60"
          >
            {schedulePending ? "Scheduling..." : "Schedule batch"}
          </button>
        </form>
      </div>

      <div className="mt-6 grid gap-4">
        {batch.variants.map((variant) => (
          <form
            key={variant.id}
            onSubmit={(event) => approveVariant(event, variant.id, variant.status !== "APPROVED")}
            className="rounded-[1.75rem] border border-slate-200 bg-slate-50/70 p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <PlatformBadge platform={variant.platform as SocialPlatform} />
              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
                {titleCase(variant.status)}
              </span>
              <span className="text-xs font-medium text-slate-500">{variant.targetAspectRatio}</span>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr,1fr]">
              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Caption</span>
                <textarea
                  name="caption"
                  defaultValue={variant.caption ?? ""}
                  rows={4}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Hashtags</span>
                <textarea
                  name="hashtags"
                  defaultValue={variant.hashtags.join(" ")}
                  rows={4}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                />
              </label>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={pendingVariantId === variant.id}
                className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {pendingVariantId === variant.id
                  ? "Saving..."
                  : variant.status === "APPROVED"
                    ? "Move back to review"
                    : "Approve variant"}
              </button>
              {variant.errorMessage ? <p className="text-sm text-rose-600">{variant.errorMessage}</p> : null}
            </div>
          </form>
        ))}
      </div>

      {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}
    </article>
  );
}
