import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/utils";
import { InviteCodeCard } from "@/components/pairing/InviteCodeCard";
import { AcceptInviteForm } from "@/components/pairing/AcceptInviteForm";
import { FloatingParticles } from "@/components/shared/FloatingParticles";
import { GradientText } from "@/components/shared/GradientText";

export default async function PairPage({ searchParams }: { searchParams: { code?: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/");
  const userId = (session.user as any).id as string;

  let couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) {
    couple = await prisma.couple.create({ data: { userAId: userId, inviteCode: generateCode(6) } });
  }
  if (couple.userBId) redirect("/dashboard");

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
      <FloatingParticles count={20} />
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold">
          Pair with your <GradientText>partner</GradientText>
        </h1>
        <p className="mt-2 text-sm text-muted">One invite, one connection. CoupleSync only works for two.</p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-5">
        <InviteCodeCard inviteCode={couple.inviteCode} />
        <AcceptInviteForm defaultCode={searchParams.code || ""} />
      </div>
    </div>
  );
}
