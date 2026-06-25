import { prisma } from "@/lib/prisma";
import { generateOtp } from "@/lib/utils";
import { sendOtpEmail } from "@/lib/email";

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS_PER_WINDOW = 5;

export async function createAndSendOtp(email: string) {
  const recentCount = await prisma.otpCode.count({
    where: { email, createdAt: { gte: new Date(Date.now() - 15 * 60 * 1000) } },
  });
  if (recentCount >= MAX_ATTEMPTS_PER_WINDOW) {
    throw new Error("Too many codes requested. Please wait a few minutes and try again.");
  }

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  await prisma.otpCode.create({ data: { email, code, expiresAt } });
  await sendOtpEmail(email, code);
}

/**
 * Verifies the code. On success, marks the row consumed and returns its id —
 * that id is passed as `verifiedToken` into the NextAuth "otp" Credentials
 * provider, which re-checks it before issuing a session.
 */
export async function verifyOtp(email: string, code: string) {
  const otp = await prisma.otpCode.findFirst({
    where: { email, code, consumed: false, expiresAt: { gte: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return null;

  await prisma.otpCode.update({ where: { id: otp.id }, data: { consumed: true } });
  return otp.id;
}
