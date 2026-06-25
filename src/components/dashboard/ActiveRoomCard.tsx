"use client";

import { useRouter } from "next/navigation";
import { Music2, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ActiveRoomCard({ room }: { room: { code: string; name: string } | null }) {
  const router = useRouter();

  async function createRoom() {
    const res = await fetch("/api/rooms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    const data = await res.json();
    if (res.ok) router.push(`/room/${data.room.code}`);
  }

  if (!room) {
    return (
      <Card className="bg-couple-gradient-soft">
        <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
          <div className="rounded-full bg-couple-gradient p-3">
            <Music2 className="h-6 w-6 text-white" />
          </div>
          <p className="font-display text-lg font-semibold">No room open yet</p>
          <p className="text-sm text-muted">Start a private listening room and invite your partner in.</p>
          <Button onClick={createRoom}>
            <Plus className="h-4 w-4" /> Create a room
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="cursor-pointer bg-couple-gradient-soft transition-transform active:scale-[0.99]" onClick={() => router.push(`/room/${room.code}`)}>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted">Active room</p>
          <p className="font-display text-xl font-semibold">{room.name}</p>
          <p className="mt-1 font-mono text-xs text-muted">Code {room.code}</p>
        </div>
        <Button size="sm">Rejoin</Button>
      </CardContent>
    </Card>
  );
}
