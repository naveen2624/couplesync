"use client";

import { useEffect, useState } from "react";
import { Bell, Heart, MessageCircle, Mic2, ListMusic, Users } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";

type Notif = { id: string; type: string; message: string; read: boolean; createdAt: string };

const ICONS: Record<string, any> = {
  PARTNER_JOINED_ROOM: Users,
  PARTNER_FAVORITED: Heart,
  PARTNER_MESSAGE: MessageCircle,
  PARTNER_VOICE_CHAT: Mic2,
  PARTNER_PLAYLIST: ListMusic,
  PARTNER_ONLINE: Users,
  SYSTEM: Bell,
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notif[]>([]);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => {
        setNotifications(d.notifications || []);
        fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
      });
  }, []);

  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Notifications</h1>
      {notifications.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center text-muted">
            <Bell className="h-6 w-6" />
            <p>You're all caught up.</p>
          </CardContent>
        </Card>
      )}
      <div className="flex flex-col gap-2">
        {notifications.map((n) => {
          const Icon = ICONS[n.type] || Bell;
          return (
            <Card key={n.id} className={!n.read ? "border-pink/30" : undefined}>
              <CardContent className="flex items-center gap-3 p-3.5">
                <div className="rounded-full bg-couple-gradient-soft p-2">
                  <Icon className="h-4 w-4 text-pink-soft" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-white/90">{n.message}</p>
                  <p className="text-[11px] text-muted">{formatRelativeTime(n.createdAt)}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
