import bcrypt from "bcryptjs";
import { PrismaClient, SocialPlatform, ConnectionStatus, BatchStatus, VariantStatus, AssetKind } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@12345", 10);

  const user = await prisma.user.upsert({
    where: { email: "admin@socialautomation.local" },
    update: {},
    create: {
      email: "admin@socialautomation.local",
      fullName: "Demo Operator",
      passwordHash
    }
  });

  const originalAsset = await prisma.mediaAsset.create({
    data: {
      kind: AssetKind.ORIGINAL,
      storagePath: "uploads/demo/original.mp4",
      originalName: "launch-campaign.mp4",
      mimeType: "video/mp4",
      width: 1920,
      height: 1080,
      durationSec: 48,
      fileSizeBytes: 24_000_000
    }
  });

  const batch = await prisma.contentBatch.upsert({
    where: { id: "demo-batch-seed" },
    update: {},
    create: {
      id: "demo-batch-seed",
      userId: user.id,
      title: "Spring campaign launch",
      baseDescription: "A product teaser highlighting the new release with upbeat motion graphics and testimonials.",
      status: BatchStatus.READY_FOR_APPROVAL,
      originalAssetId: originalAsset.id
    }
  });

  await prisma.socialConnection.createMany({
    data: [
      {
        userId: user.id,
        platform: SocialPlatform.INSTAGRAM,
        accountLabel: "@brandstudio",
        accessTokenEncrypted: "demo-token",
        status: ConnectionStatus.ACTIVE,
        scopes: ["content_publish", "basic"]
      },
      {
        userId: user.id,
        platform: SocialPlatform.LINKEDIN,
        accountLabel: "Brand Studio Company Page",
        accessTokenEncrypted: "demo-token",
        status: ConnectionStatus.EXPIRED,
        scopes: ["w_member_social", "r_basicprofile"]
      }
    ],
    skipDuplicates: true
  });

  for (const platform of [SocialPlatform.TIKTOK, SocialPlatform.INSTAGRAM, SocialPlatform.LINKEDIN]) {
    await prisma.platformVariant.upsert({
      where: { batchId_platform: { batchId: batch.id, platform } },
      update: {},
      create: {
        batchId: batch.id,
        platform,
        status: VariantStatus.READY_FOR_APPROVAL,
        caption:
          platform === SocialPlatform.LINKEDIN
            ? "A concise product story that shows how teams can move faster without losing creative quality."
            : "Launch energy in one cut. Fast visuals, bold message, and a clear call to action.",
        hashtags:
          platform === SocialPlatform.LINKEDIN
            ? ["#ProductMarketing", "#BrandStrategy", "#CreativeOps"]
            : ["#LaunchDay", "#BrandStory", "#ContentAutomation"],
        toneLabel: platform === SocialPlatform.LINKEDIN ? "Professional and value-driven" : "Short, energetic, and scroll-first",
        targetAspectRatio: platform === SocialPlatform.LINKEDIN ? "1:1" : "9:16",
        durationLimitSec: platform === SocialPlatform.LINKEDIN ? 180 : 60
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

