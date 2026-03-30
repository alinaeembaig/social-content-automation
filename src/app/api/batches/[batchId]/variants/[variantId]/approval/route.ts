import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { updateVariantApproval } from "@/server/services/content";

const schema = z.object({
  approved: z.boolean(),
  caption: z.string().optional(),
  hashtags: z.array(z.string()).optional()
});

type Context = {
  params: {
    batchId: string;
    variantId: string;
  };
};

export async function POST(request: Request, context: Context) {
  try {
    await requireUser();
    const parse = schema.safeParse(await request.json());

    if (!parse.success) {
      return fail("Invalid approval payload", 422);
    }

    const variant = await updateVariantApproval({
      batchId: context.params.batchId,
      variantId: context.params.variantId,
      approved: parse.data.approved,
      caption: parse.data.caption,
      hashtags: parse.data.hashtags
    });

    return ok({ variant });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("Unauthorized", 401);
    }

    return fail(error instanceof Error ? error.message : "Approval update failed", 500);
  }
}

