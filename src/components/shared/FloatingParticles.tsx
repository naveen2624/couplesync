"use client";

import { useMemo } from "react";

/** Ambient floating particles for the dark gradient backdrop — subtle, not the page's signature element. */
export function FloatingParticles({ count = 18 }: { count?: number }) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 2 + Math.random() * 4,
        delay: Math.random() * 14,
        duration: 10 + Math.random() * 10,
        hue: i % 3 === 0 ? "#FF4F9A" : i % 3 === 1 ? "#8B5CF6" : "#4F8DFF",
      })),
    [count]
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-radial-glow" />
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute bottom-0 rounded-full opacity-60 animate-float"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            backgroundColor: p.hue,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            boxShadow: `0 0 12px ${p.hue}`,
          }}
        />
      ))}
    </div>
  );
}
