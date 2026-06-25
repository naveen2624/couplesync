"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Bell, Settings, LogOut, ShieldCheck } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { GradientText } from "@/components/shared/GradientText";
import { useSocket } from "@/hooks/useSocket";

export function Navbar({ notificationCount = 0 }: { notificationCount?: number }) {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.isAdmin;
  useSocket(); // keeps presence heartbeat alive on every authenticated page

  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-bg/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/dashboard" className="font-display text-lg font-bold">
          Couple<GradientText>Sync</GradientText>
        </Link>

        <div className="flex items-center gap-3">
          <Link href="/notifications" className="relative rounded-full p-2 text-white/70 hover:bg-white/5 hover:text-white focus-ring" aria-label="Notifications">
            <Bell className="h-5 w-5" />
            {notificationCount > 0 && (
              <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-pink" />
            )}
          </Link>
          {isAdmin && (
            <Link href="/admin" className="rounded-full p-2 text-white/70 hover:bg-white/5 hover:text-white focus-ring" aria-label="Admin">
              <ShieldCheck className="h-5 w-5" />
            </Link>
          )}
          <Link href="/settings" className="rounded-full p-2 text-white/70 hover:bg-white/5 hover:text-white focus-ring" aria-label="Settings">
            <Settings className="h-5 w-5" />
          </Link>
          <Avatar className="h-9 w-9">
            <AvatarImage src={session?.user?.image || undefined} alt={session?.user?.name || "You"} />
            <AvatarFallback>{session?.user?.name?.[0] || "Y"}</AvatarFallback>
          </Avatar>
          <button onClick={() => signOut()} className="rounded-full p-2 text-white/50 hover:bg-white/5 hover:text-white focus-ring" aria-label="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
