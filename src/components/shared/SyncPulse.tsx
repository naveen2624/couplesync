"use client";

import { cn } from "@/lib/utils";

/**
 * Signature element: two waveforms (pink = you, blue = partner) breathing
 * in and out on a shared beat — visual shorthand for "two people, one rhythm."
 * Used wherever sync state matters: pairing screen, room header, dashboard.
 */
export function SyncPulse({
  active = true,
  size = "md",
  className,
}: {
  active?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const heights = size === "sm" ? [6, 10, 14, 10, 6] : size === "lg" ? [12, 20, 28, 20, 12] : [8, 14, 20, 14, 8];
  const barWidth = size === "sm" ? 2 : size === "lg" ? 4 : 3;

  return (
    <div className={cn("flex items-end gap-[3px]", className)} aria-hidden>
      {heights.map((h, i) => (
        <span
          key={`a-${i}`}
          className={cn("rounded-full bg-pink", active && "animate-pulse-sync")}
          style={{
            width: barWidth,
            height: h,
            animationDelay: `${i * 0.08}s`,
            opacity: active ? undefined : 0.3,
          }}
        />
      ))}
      <span className="mx-1 h-1 w-1 rounded-full bg-white/30" />
      {heights.map((h, i) => (
        <span
          key={`b-${i}`}
          className={cn("rounded-full bg-blue", active && "animate-pulse-sync")}
          style={{
            width: barWidth,
            height: h,
            animationDelay: `${i * 0.08 + 0.04}s`,
            opacity: active ? undefined : 0.3,
          }}
        />
      ))}
    </div>
  );
}
