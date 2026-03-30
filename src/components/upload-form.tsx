"use client";

import { FormEvent, useState } from "react";
import { SocialPlatform } from "@prisma/client";
import { SUPPORTED_PLATFORMS } from "@/lib/platforms";
import { PlatformBadge } from "@/components/platform-badge";

export function UploadForm() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([
    SocialPlatform.INSTAGRAM,
    SocialPlatform.TIKTOK,
    SocialPlatform.LINKEDIN
  ]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function togglePlatform(platform: SocialPlatform) {
    setSelectedPlatforms((current) =>
      current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform]
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    formData.delete("platforms");
    for (const platform of selectedPlatforms) {
      formData.append("platforms", platform);
    }

    const response = await fetch("/api/batches", {
      method: "POST",
      body: formData
    });

    const payload = await response.json();
    setPending(false);

    if (!response.ok) {
      setMessage(payload.error ?? "Upload failed");
      return;
    }

    setMessage("Upload accepted. The worker will process variants in the background.");
    window.location.reload();
  }

  return (
    <section className="rounded-[2rem] border border-slate-200/80 bg-white/90 p-6 shadow-soft">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-tide">Create batch</p>
        <h2 className="text-2xl font-semibold text-slate-900">Upload once, adapt everywhere</h2>
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Local storage is active for this setup. Upload a video, choose platforms, and the worker will generate
          draft-ready variants with captions and hashtags.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid gap-5 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="grid gap-4">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-700">Title</span>
            <input
              name="title"
              required
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-tide focus:bg-white"
              placeholder="Campaign name or post title"
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-700">Base description</span>
            <textarea
              name="baseDescription"
              required
              rows={5}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-tide focus:bg-white"
              placeholder="Describe the video, message, CTA, and context."
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-slate-700">Video file</span>
            <input
              name="video"
              type="file"
              accept="video/mp4,video/quicktime"
              required
              className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm"
            />
          </label>
        </div>

        <div className="rounded-[1.75rem] bg-slate-950 p-5 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-300">Platforms</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {SUPPORTED_PLATFORMS.map((platform) => {
              const active = selectedPlatforms.includes(platform);
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => togglePlatform(platform)}
                  className={`rounded-full border px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition ${
                    active
                      ? "border-amber-300 bg-amber-300 text-slate-950"
                      : "border-white/20 bg-white/5 text-white/80 hover:border-white/40"
                  }`}
                >
                  {platform}
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-[1.5rem] bg-white/10 p-4">
            <p className="text-sm text-white/70">Selected outputs</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedPlatforms.map((platform) => (
                <PlatformBadge key={platform} platform={platform} />
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={pending || selectedPlatforms.length === 0}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-amber-300 to-orange-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Uploading..." : "Create content batch"}
          </button>

          {message ? <p className="mt-4 text-sm text-white/80">{message}</p> : null}
        </div>
      </form>
    </section>
  );
}
