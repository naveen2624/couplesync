"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ListMusic, Heart, BarChart3, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/playlists", label: "Playlists", icon: ListMusic },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/memories", label: "Memories", icon: Sparkles },
  { href: "/stats", label: "Stats", icon: BarChart3 },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-bg/80 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="flex items-center justify-between px-2">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname?.startsWith(href);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors focus-ring",
                  active ? "text-white" : "text-white/40"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-pink")} strokeWidth={active ? 2.4 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
