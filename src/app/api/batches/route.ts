import { SocialPlatform } from "@prisma/client";
import { z } from "zod";
import { env } from "@/env";
import { requireUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { SUPPORTED_PLATFORMS } from "@/lib/platforms";
import { createContentBatch } from "@/server/services/content";

const acceptedMimeTypes = new Set(["video/mp4", "video/quicktime"]);

const schema = z.object({
  title: z.string().min(2),
  baseDescription: z.string().min(10),
  platforms: z.array(z.nativeEnum(SocialPlatform)).min(1)
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const formData = await request.formData();
    const file = formData.get("video");

    if (!(file instanceof File)) {
      return fail("Video file is required", 422);
    }

    if (!acceptedMimeTypes.has(file.type)) {
      return fail("Only MP4 and MOV uploads are supported", 422);
    }

    if (file.size > env.MAX_UPLOAD_SIZE_MB * 1024 * 1024) {
      return fail(`File exceeds the ${env.MAX_UPLOAD_SIZE_MB}MB limit`, 422);
    }

    const payload = schema.safeParse({
      title: formData.get("title"),
      baseDescription: formData.get("baseDescription"),
      platforms: formData.getAll("platforms").filter((platform): platform is SocialPlatform =>
        SUPPORTED_PLATFORMS.includes(platform as SocialPlatform)
      )
    });

    if (!payload.success) {
      return fail("Invalid batch payload", 422);
    }

    const arrayBuffer = await file.arrayBuffer();
    const batch = await createContentBatch({
      userId: user.id,
      title: payload.data.title,
      baseDescription: payload.data.baseDescription,
      platforms: payload.data.platforms,
      file: {
        buffer: Buffer.from(arrayBuffer),
        name: file.name,
        size: file.size,
        type: file.type
      }
    });

    return ok({ batch }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("Unauthorized", 401);
    }

    return fail(error instanceof Error ? error.message : "Batch creation failed", 500);
  }
}

