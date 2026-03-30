import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { scheduleBatch } from "@/server/services/content";

const schema = z.object({
  scheduledFor: z.string().min(1)
});

type Context = {
  params: {
    batchId: string;
  };
};

export async function POST(request: Request, context: Context) {
  try {
    await requireUser();
    const parse = schema.safeParse(await request.json());

    if (!parse.success) {
      return fail("Invalid schedule payload", 422);
    }

    const scheduledFor = new Date(parse.data.scheduledFor);
    if (Number.isNaN(scheduledFor.getTime())) {
      return fail("Invalid schedule date", 422);
    }

    await scheduleBatch(context.params.batchId, scheduledFor);
    return ok({ scheduledFor: scheduledFor.toISOString() });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("Unauthorized", 401);
    }

    return fail(error instanceof Error ? error.message : "Scheduling failed", 500);
  }
}

