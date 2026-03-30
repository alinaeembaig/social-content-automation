import { BatchStatus, PublishStatus, VariantStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function publishVariant(variantId: string) {
  const variant = await prisma.platformVariant.findUnique({
    where: { id: variantId },
    include: {
      batch: true
    }
  });

  if (!variant) {
    throw new Error("Variant not found");
  }

  const attempt = await prisma.publishAttempt.create({
    data: {
      batchId: variant.batchId,
      variantId: variant.id,
      platform: variant.platform,
      scheduledFor: variant.scheduledFor,
      attemptedAt: new Date()
    }
  });

  const responseMessage =
    "Publishing adapter stubbed for MVP setup. Connect platform credentials and implement final API scopes before production use.";

  await prisma.publishAttempt.update({
    where: { id: attempt.id },
    data: {
      status: PublishStatus.FAILED,
      responseMessage
    }
  });

  await prisma.platformVariant.update({
    where: { id: variant.id },
    data: {
      status: VariantStatus.FAILED,
      errorMessage: responseMessage
    }
  });

  const remaining = await prisma.platformVariant.findMany({
    where: { batchId: variant.batchId }
  });

  await prisma.contentBatch.update({
    where: { id: variant.batchId },
    data: {
      status: remaining.some((item) => item.status === VariantStatus.FAILED) ? BatchStatus.FAILED : BatchStatus.PUBLISHED
    }
  });
}

