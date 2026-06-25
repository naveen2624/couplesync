"use client";

import { useEffect, useState } from "react";
import { formatRelativeTime } from "@/lib/utils";

type AdminRoom = {
  id: string;
  code: string;
  name: string;
  isPlaying: boolean;
  updatedAt: string;
  currentSong: { title: string } | null;
  couple: { userA: { name: string | null }; userB: { name: string | null } | null };
};

export function RoomsTable() {
  const [rooms, setRooms] = useState<AdminRoom[]>([]);

  useEffect(() => {
    fetch("/api/admin/rooms").then((r) => r.json()).then((d) => setRooms(d.rooms || []));
  }, []);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="pb-2">Room</th>
            <th className="pb-2">Couple</th>
            <th className="pb-2">Now playing</th>
            <th className="pb-2">Updated</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((r) => (
            <tr key={r.id} className="border-t border-white/8">
              <td className="py-2.5">
                <p className="text-white">{r.name}</p>
                <p className="font-mono text-xs text-muted">{r.code}</p>
              </td>
              <td className="py-2.5 text-muted">
                {r.couple.userA.name} & {r.couple.userB?.name || "—"}
              </td>
              <td className="py-2.5 text-muted">{r.currentSong?.title || "—"} {r.isPlaying && "▶"}</td>
              <td className="py-2.5 text-muted">{formatRelativeTime(r.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
