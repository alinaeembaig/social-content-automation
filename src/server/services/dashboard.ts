import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";

export async function getDashboardData() {
  const user = await requireUser();

  const [connections, batches] = await Promise.all([
    prisma.socialConnection.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    }),
    prisma.contentBatch.findMany({
      where: { userId: user.id },
      include: {
        originalAsset: true,
        variants: {
          orderBy: { platform: "asc" }
        }
      },
      orderBy: { createdAt: "desc" }
    })
  ]);

  const stats = {
    totalBatches: batches.length,
    readyForApproval: batches.filter((batch) => batch.status === "READY_FOR_APPROVAL").length,
    scheduled: batches.filter((batch) => batch.status === "SCHEDULED").length,
    connectedAccounts: connections.filter((connection) => connection.status === "ACTIVE").length
  };

  return {
    user,
    connections,
    batches,
    stats
  };
}

