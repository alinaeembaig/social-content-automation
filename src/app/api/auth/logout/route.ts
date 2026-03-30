import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth/session";
import { env } from "@/env";

export async function POST() {
  clearSession();
  return NextResponse.redirect(new URL("/login", env.APP_URL));
}
