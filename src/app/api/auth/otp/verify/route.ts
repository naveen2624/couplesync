import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyOtp } from "@/lib/otp";

const schema = z.object({ email: z.string().email(), code: z.string().length(6) });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const verifiedToken = await verifyOtp(parsed.data.email, parsed.data.code);
  if (!verifiedToken) {
    return NextResponse.json({ error: "That code is invalid or expired" }, { status: 400 });
  }

  // Client takes this token and calls next-auth/react's signIn("otp", { email, verifiedToken })
  return NextResponse.json({ verifiedToken });
}
