import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { cache } from "react";
import { env } from "@/env";
import { prisma } from "@/lib/prisma";

const SESSION_COOKIE = "sca_session";

type SessionPayload = {
  sub: string;
  email: string;
  name: string;
};

function getSecret() {
  return new TextEncoder().encode(env.AUTH_SECRET);
}

export async function createSession(user: { id: string; email: string; fullName: string }) {
  const token = await new SignJWT({ email: user.email, name: user.fullName })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function clearSession() {
  cookies().delete(SESSION_COOKIE);
}

export const getSession = cache(async () => {
  const token = cookies().get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
});

export async function requireUser() {
  const session = await getSession();
  if (!session?.sub) {
    throw new Error("UNAUTHORIZED");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.sub }
  });

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  return user;
}

