import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAndSendOtp } from "@/lib/otp";

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  try {
    await createAndSendOtp(parsed.data.email);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Could not send code" }, { status: 429 });
  }
}
