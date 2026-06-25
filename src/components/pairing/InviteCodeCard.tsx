"use client";

import { useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function InviteCodeCard({ inviteCode: initialCode }: { inviteCode: string }) {
  const [inviteCode, setInviteCode] = useState(initialCode);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const link = typeof window !== "undefined" ? `${window.location.origin}/pair?code=${inviteCode}` : "";

  function copy(value: string, which: "code" | "link") {
    navigator.clipboard.writeText(value);
    setCopied(which);
    setTimeout(() => setCopied(null), 1500);
  }

  async function regenerate() {
    setRegenerating(true);
    const res = await fetch("/api/couple/invite", { method: "POST" });
    const data = await res.json();
    if (res.ok) setInviteCode(data.inviteCode);
    setRegenerating(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your invite code</CardTitle>
        <CardDescription>Share this with your partner so they can pair with you.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between rounded-xl2 border border-white/10 bg-black/20 px-5 py-4">
          <span className="font-mono text-3xl font-bold tracking-[0.3em] text-gradient">{inviteCode}</span>
          <button onClick={() => copy(inviteCode, "code")} className="rounded-full p-2 hover:bg-white/10 focus-ring" aria-label="Copy code">
            {copied === "code" ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-white/70" />}
          </button>
        </div>
        <Button variant="secondary" onClick={() => copy(link, "link")}>
          {copied === "link" ? "Link copied!" : "Copy share link"}
        </Button>
        <button onClick={regenerate} disabled={regenerating} className="flex items-center justify-center gap-1.5 text-xs text-muted hover:text-white disabled:opacity-50">
          <RefreshCw className={`h-3 w-3 ${regenerating ? "animate-spin" : ""}`} /> Generate a new code
        </button>
      </CardContent>
    </Card>
  );
}
