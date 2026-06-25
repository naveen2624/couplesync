"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, Share2, Check } from "lucide-react";
import { SyncPulse } from "@/components/shared/SyncPulse";

export function RoomHeader({ name, code, partnerOnline }: { name: string; code: string; partnerOnline: boolean }) {
  const [copied, setCopied] = useState(false);

  function share() {
    const link = `${window.location.origin}/room/${code}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Link href="/dashboard" className="rounded-full p-1.5 hover:bg-white/10">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <p className="font-display text-lg font-semibold leading-tight">{name}</p>
          <p className="font-mono text-[11px] text-muted">Code {code}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <SyncPulse size="sm" active={partnerOnline} />
        <button onClick={share} className="rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white">
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
