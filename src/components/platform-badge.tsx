import { SocialPlatform } from "@prisma/client";
import { PLATFORM_SPECS } from "@/lib/platforms";

export function PlatformBadge({ platform }: { platform: SocialPlatform }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700 backdrop-blur">
      {PLATFORM_SPECS[platform].label}
    </span>
  );
}

