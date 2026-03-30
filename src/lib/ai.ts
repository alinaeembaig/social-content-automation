import OpenAI from "openai";
import { SocialPlatform } from "@prisma/client";
import { env } from "@/env";
import { PLATFORM_SPECS } from "@/lib/platforms";

type AIResult = {
  caption: string;
  hashtags: string[];
};

function buildFallback(baseDescription: string, platform: SocialPlatform): AIResult {
  const platformSpec = PLATFORM_SPECS[platform];
  const base = baseDescription.trim().slice(0, Math.max(120, platformSpec.maxCaptionChars - 80));
  const hashtags = ["#ContentAutomation", "#VideoMarketing", `#${platformSpec.label.replace(/\s+/g, "")}`];

  return {
    caption: `${base}\n\nAdapted for ${platformSpec.label.toLowerCase()} with a ${platformSpec.tone.toLowerCase()} tone.`,
    hashtags
  };
}

export async function generateCaptionAndHashtags(input: {
  title: string;
  baseDescription: string;
  platform: SocialPlatform;
}) {
  if (!env.OPENAI_API_KEY) {
    return buildFallback(input.baseDescription, input.platform);
  }

  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const platformSpec = PLATFORM_SPECS[input.platform];

  const completion = await client.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: "system",
        content:
          "You generate platform-specific social copy. Return strict JSON with caption:string and hashtags:string[]."
      },
      {
        role: "user",
        content: `Title: ${input.title}
Base description: ${input.baseDescription}
Platform: ${platformSpec.label}
Tone: ${platformSpec.tone}
Caption limit: ${platformSpec.maxCaptionChars}
Provide 3 to 6 relevant hashtags.`
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "social_copy",
        schema: {
          type: "object",
          properties: {
            caption: { type: "string" },
            hashtags: {
              type: "array",
              items: { type: "string" },
              minItems: 3,
              maxItems: 6
            }
          },
          required: ["caption", "hashtags"],
          additionalProperties: false
        }
      }
    }
  });

  const output = completion.output_text ? JSON.parse(completion.output_text) : buildFallback(input.baseDescription, input.platform);
  return {
    caption: String(output.caption).slice(0, platformSpec.maxCaptionChars),
    hashtags: Array.isArray(output.hashtags) ? output.hashtags.map(String) : []
  } satisfies AIResult;
}

