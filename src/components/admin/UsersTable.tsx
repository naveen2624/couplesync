"use client";

import { useEffect, useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/utils";

type AdminUser = { id: string; name: string | null; email: string; image: string | null; status: string; createdAt: string; lastSeenAt: string; isAdmin: boolean };

export function UsersTable() {
  const [users, setUsers] = useState<AdminUser[]>([]);

  useEffect(() => {
    fetch("/api/admin/users").then((r) => r.json()).then((d) => setUsers(d.users || []));
  }, []);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="pb-2">User</th>
            <th className="pb-2">Status</th>
            <th className="pb-2">Joined</th>
            <th className="pb-2">Last seen</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t border-white/8">
              <td className="flex items-center gap-2 py-2.5">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={u.image || undefined} />
                  <AvatarFallback>{u.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-white">{u.name || "—"}</p>
                  <p className="text-xs text-muted">{u.email}</p>
                </div>
                {u.isAdmin && <Badge variant="secondary" className="ml-1">Admin</Badge>}
              </td>
              <td className="py-2.5">
                <Badge variant="outline">{u.status}</Badge>
              </td>
              <td className="py-2.5 text-muted">{formatRelativeTime(u.createdAt)}</td>
              <td className="py-2.5 text-muted">{formatRelativeTime(u.lastSeenAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
