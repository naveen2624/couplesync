import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { LoginCard } from "@/components/auth/LoginCard";
import { FloatingParticles } from "@/components/shared/FloatingParticles";
import { GradientText } from "@/components/shared/GradientText";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session?.user) redirect("/dashboard");

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-10 px-4 py-12">
      <FloatingParticles count={26} />

      <div className="text-center">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          One song.
          <br />
          <GradientText>Two heartbeats.</GradientText>
        </h1>
        <p className="mx-auto mt-4 max-w-xs text-[15px] text-muted">
          Listen, talk, and keep your memories together — no matter the distance.
        </p>
      </div>

      <LoginCard />

      <p className="max-w-xs text-center text-xs text-muted">
        CoupleSync is built for exactly two people. Pair with your partner after signing in.
      </p>
    </div>
  );
}
