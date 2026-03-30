import { z } from "zod";
import { createSession } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http";
import { verifyPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const parse = schema.safeParse(await request.json());
  if (!parse.success) {
    return fail("Invalid login payload", 422);
  }

  const user = await prisma.user.findUnique({
    where: { email: parse.data.email.toLowerCase() }
  });

  if (!user) {
    return fail("Invalid email or password", 401);
  }

  const valid = await verifyPassword(parse.data.password, user.passwordHash);
  if (!valid) {
    return fail("Invalid email or password", 401);
  }

  await createSession(user);
  return ok({ user: { id: user.id, email: user.email, fullName: user.fullName } });
}

