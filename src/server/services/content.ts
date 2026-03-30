import { AssetKind, BatchStatus, SocialPlatform, VariantStatus } from "@prisma/client";
import ffmpegPath from "ffmpeg-static";
import { spawn } from "node:child_process";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { generateCaptionAndHashtags } from "@/lib/ai";
import { PLATFORM_SPECS } from "@/lib/platforms";
import { reserveProcessedPath, storeUpload } from "@/lib/storage";
import { getContentQueue, getPublishQueue } from "@/lib/queue";
import { env } from "@/env";

const resolvedFfmpegPath = env.FFMPEG_PATH || ffmpegPath;

export async function createContentBatch(input: {
  userId: string;
  title: string;
  baseDescription: string;
  platforms: SocialPlatform[];
  file: {
    buffer: Buffer;
    name: string;
    size: number;
    type: string;
  };
}) {
  const saved = await storeUpload(input.file.buffer, input.file.name);

  const batch = await prisma.$transaction(async (tx) => {
    const originalAsset = await tx.mediaAsset.create({
      data: {
        kind: AssetKind.ORIGINAL,
        storagePath: saved.relativePath,
        originalName: input.file.name,
        mimeType: input.file.type || "video/mp4",
        fileSizeBytes: input.file.size
      }
    });

    return tx.contentBatch.create({
      data: {
        userId: input.userId,
        title: input.title,
        baseDescription: input.baseDescription,
        status: BatchStatus.PROCESSING,
        originalAssetId: originalAsset.id,
        variants: {
          create: input.platforms.map((platform) => ({
            platform,
            status: VariantStatus.PENDING,
            toneLabel: PLATFORM_SPECS[platform].tone,
            targetAspectRatio: PLATFORM_SPECS[platform].preferredAspectRatio,
            durationLimitSec: PLATFORM_SPECS[platform].maxDurationSec
          }))
        }
      },
      include: {
        originalAsset: true,
        variants: true
      }
    });
  });

  await getContentQueue().add("process-batch", { batchId: batch.id });
  return batch;
}

export async function processContentBatch(batchId: string) {
  const batch = await prisma.contentBatch.findUnique({
    where: { id: batchId },
    include: {
      originalAsset: true,
      variants: true
    }
  });

  if (!batch || !batch.originalAsset) {
    throw new Error("Batch not found");
  }

  const inputPath = path.resolve(env.STORAGE_ROOT, batch.originalAsset.storagePath);

  await prisma.contentBatch.update({
    where: { id: batchId },
    data: { status: BatchStatus.PROCESSING, processingError: null }
  });

  for (const variant of batch.variants) {
    await prisma.platformVariant.update({
      where: { id: variant.id },
      data: { status: VariantStatus.PROCESSING, errorMessage: null }
    });

    try {
      const processedPath = await reserveProcessedPath(`${variant.platform.toLowerCase()}.mp4`);
      await adaptVideoForPlatform(inputPath, processedPath.fullPath, variant.platform);
      const ai = await generateCaptionAndHashtags({
        title: batch.title,
        baseDescription: batch.baseDescription,
        platform: variant.platform
      });

      const asset = await prisma.mediaAsset.create({
        data: {
          batchId: batch.id,
          kind: AssetKind.PROCESSED,
          storagePath: processedPath.relativePath,
          originalName: `${variant.platform.toLowerCase()}-${batch.originalAsset.originalName}`,
          mimeType: "video/mp4",
          fileSizeBytes: 0
        }
      });

      await prisma.platformVariant.update({
        where: { id: variant.id },
        data: {
          status: VariantStatus.READY_FOR_APPROVAL,
          caption: ai.caption,
          hashtags: ai.hashtags,
          processedAssetId: asset.id
        }
      });
    } catch (error) {
      await prisma.platformVariant.update({
        where: { id: variant.id },
        data: {
          status: VariantStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : "Processing failed"
        }
      });
    }
  }

  const fresh = await prisma.platformVariant.findMany({
    where: { batchId }
  });

  const allFailed = fresh.every((variant) => variant.status === VariantStatus.FAILED);
  const hasPending = fresh.some((variant) => variant.status === VariantStatus.PROCESSING || variant.status === VariantStatus.PENDING);

  await prisma.contentBatch.update({
    where: { id: batchId },
    data: {
      status: allFailed ? BatchStatus.FAILED : hasPending ? BatchStatus.PROCESSING : BatchStatus.READY_FOR_APPROVAL,
      processingError: allFailed ? "All platform variants failed processing." : null
    }
  });
}

async function adaptVideoForPlatform(inputPath: string, outputPath: string, platform: SocialPlatform) {
  if (!resolvedFfmpegPath) {
    throw new Error("FFmpeg binary is not available. Install ffmpeg or set FFMPEG_PATH.");
  }

  const target = PLATFORM_SPECS[platform];
  const size = target.preferredAspectRatio === "16:9" ? "1920x1080" : target.preferredAspectRatio === "1:1" ? "1080x1080" : "1080x1920";

  await new Promise<void>((resolve, reject) => {
    const process = spawn(resolvedFfmpegPath, [
      "-i",
      inputPath,
      "-vf",
      `scale=${size}:force_original_aspect_ratio=decrease,pad=${size}:(ow-iw)/2:(oh-ih)/2:color=#111827`,
      "-t",
      String(target.maxDurationSec),
      "-preset",
      "fast",
      "-movflags",
      "+faststart",
      "-y",
      outputPath
    ]);

    let stderr = "";
    process.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    process.on("error", (error) => reject(error));
    process.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr || `ffmpeg exited with code ${code}`));
    });
  });
}

export async function updateVariantApproval(input: {
  batchId: string;
  variantId: string;
  approved: boolean;
  caption?: string;
  hashtags?: string[];
}) {
  const existing = await prisma.platformVariant.findFirst({
    where: {
      id: input.variantId,
      batchId: input.batchId
    }
  });

  if (!existing) {
    throw new Error("Variant not found");
  }

  const variant = await prisma.platformVariant.update({
    where: { id: input.variantId },
    data: {
      caption: input.caption ?? existing.caption,
      hashtags: input.hashtags ?? existing.hashtags,
      approvalGrantedAt: input.approved ? new Date() : null,
      status: input.approved ? VariantStatus.APPROVED : VariantStatus.READY_FOR_APPROVAL
    }
  });

  const variants = await prisma.platformVariant.findMany({
    where: { batchId: input.batchId }
  });

  await prisma.contentBatch.update({
    where: { id: input.batchId },
    data: {
      status: variants.every((item) => item.status === VariantStatus.APPROVED)
        ? BatchStatus.APPROVED
        : BatchStatus.READY_FOR_APPROVAL
    }
  });

  return variant;
}

export async function scheduleBatch(batchId: string, scheduledFor: Date) {
  const batch = await prisma.contentBatch.findUnique({
    where: { id: batchId },
    include: { variants: true }
  });

  if (!batch) {
    throw new Error("Batch not found");
  }

  const approvedVariants = batch.variants.filter((variant) => variant.status === VariantStatus.APPROVED);

  await prisma.$transaction(async (tx) => {
    await tx.contentBatch.update({
      where: { id: batchId },
      data: {
        status: BatchStatus.SCHEDULED,
        scheduledFor
      }
    });

    for (const variant of approvedVariants) {
      await tx.platformVariant.update({
        where: { id: variant.id },
        data: {
          status: VariantStatus.SCHEDULED,
          scheduledFor
        }
      });
    }
  });

  for (const variant of approvedVariants) {
    await getPublishQueue().add(
      "publish-variant",
      {
        batchId,
        variantId: variant.id
      },
      {
        delay: Math.max(0, scheduledFor.getTime() - Date.now())
      }
    );
  }
}
