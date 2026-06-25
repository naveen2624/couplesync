"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Health = {
  database: string;
  userCount: number;
  coupleCount: number;
  activeRooms: number;
  messageCount: number;
  livekitConfigured: boolean;
  youtubeConfigured: boolean;
};

export function HealthPanel() {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    fetch("/api/admin/health").then((r) => r.json()).then(setHealth);
  }, []);

  if (!health) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Tile label="Database" value={<Badge variant={health.database === "healthy" ? "default" : "destructive"}>{health.database}</Badge>} />
      <Tile label="Users" value={health.userCount} />
      <Tile label="Couples" value={health.coupleCount} />
      <Tile label="Active rooms" value={health.activeRooms} />
      <Tile label="Messages sent" value={health.messageCount} />
      <Tile label="LiveKit" value={<Badge variant={health.livekitConfigured ? "default" : "outline"}>{health.livekitConfigured ? "configured" : "missing key"}</Badge>} />
      <Tile label="YouTube API" value={<Badge variant={health.youtubeConfigured ? "default" : "outline"}>{health.youtubeConfigured ? "configured" : "missing key"}</Badge>} />
    </div>
  );
}

function Tile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="font-display text-lg font-bold">{value}</div>
        <p className="text-xs text-muted">{label}</p>
      </CardContent>
    </Card>
  );
}
