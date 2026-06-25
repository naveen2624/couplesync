import Link from "next/link";
import { ListMusic, Heart, Sparkles, BarChart3 } from "lucide-react";

const actions = [
  { href: "/playlists", label: "Playlists", icon: ListMusic },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/memories", label: "Memories", icon: Sparkles },
  { href: "/stats", label: "Stats", icon: BarChart3 },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-4 gap-3">
      {actions.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} className="glass flex flex-col items-center gap-2 rounded-xl2 p-4 text-center transition-colors hover:bg-white/10">
          <Icon className="h-5 w-5 text-pink-soft" />
          <span className="text-[11px] text-white/80">{label}</span>
        </Link>
      ))}
    </div>
  );
}
