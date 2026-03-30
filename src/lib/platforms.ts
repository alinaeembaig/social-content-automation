import { SocialPlatform } from "@prisma/client";

export type PlatformSpec = {
  label: string;
  aspectRatios: string[];
  preferredAspectRatio: string;
  maxDurationSec: number;
  tone: string;
  maxCaptionChars: number;
};

export const PLATFORM_SPECS: Record<SocialPlatform, PlatformSpec> = {
  FACEBOOK: {
    label: "Facebook Feed",
    aspectRatios: ["1:1", "4:5"],
    preferredAspectRatio: "4:5",
    maxDurationSec: 240,
    tone: "Clear, approachable, and shareable",
    maxCaptionChars: 63206
  },
  INSTAGRAM: {
    label: "Instagram Reels",
    aspectRatios: ["9:16"],
    preferredAspectRatio: "9:16",
    maxDurationSec: 90,
    tone: "Balanced, visual, and hashtag-rich",
    maxCaptionChars: 2200
  },
  YOUTUBE: {
    label: "YouTube Shorts",
    aspectRatios: ["9:16"],
    preferredAspectRatio: "9:16",
    maxDurationSec: 60,
    tone: "Search-aware, concise, and hook-driven",
    maxCaptionChars: 100
  },
  TIKTOK: {
    label: "TikTok",
    aspectRatios: ["9:16"],
    preferredAspectRatio: "9:16",
    maxDurationSec: 60,
    tone: "Trendy, quick, and emoji-friendly",
    maxCaptionChars: 2200
  },
  SNAPCHAT: {
    label: "Snapchat",
    aspectRatios: ["9:16"],
    preferredAspectRatio: "9:16",
    maxDurationSec: 60,
    tone: "Fast, playful, and direct",
    maxCaptionChars: 250
  },
  LINKEDIN: {
    label: "LinkedIn",
    aspectRatios: ["1:1", "16:9"],
    preferredAspectRatio: "1:1",
    maxDurationSec: 180,
    tone: "Professional, value-driven, and insight-focused",
    maxCaptionChars: 3000
  }
};

export const SUPPORTED_PLATFORMS = Object.keys(PLATFORM_SPECS) as SocialPlatform[];

