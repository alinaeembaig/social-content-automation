import { z } from "zod";
import { createSession } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { fail, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const parse = schema.safeParse(await request.json());
  if (!parse.success) {
    return fail("Invalid registration payload", 422);
  }

  const existing = await prisma.user.findUnique({
    where: { email: parse.data.email.toLowerCase() }
  });

  if (existing) {
    return fail("Email is already in use", 409);
  }

  const user = await prisma.user.create({
    data: {
      fullName: parse.data.fullName,
      email: parse.data.email.toLowerCase(),
      passwordHash: await hashPassword(parse.data.password)
    }
  });

  await createSession(user);
  return ok({ user: { id: user.id, email: user.email, fullName: user.fullName } }, { status: 201 });
}

