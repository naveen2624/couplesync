"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { usePresence } from "@/hooks/usePresence";
import { PRESENCE_LABELS, PRESENCE_COLORS } from "@/lib/constants";

export function PartnerStatusCard({
  partner,
}: {
  partner: { id: string; name: string | null; image: string | null; status: string } | null;
}) {
  const liveStatus = usePresence(partner?.id);
  const status = liveStatus || partner?.status || "OFFLINE";

  if (!partner) {
    return (
      <Card>
        <CardContent className="flex items-center gap-3 p-4 text-sm text-muted">
          Waiting for your partner to pair up.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="relative">
          <Avatar className="h-11 w-11">
            <AvatarImage src={partner.image || undefined} />
            <AvatarFallback>{partner.name?.[0] || "P"}</AvatarFallback>
          </Avatar>
          <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-bg ${PRESENCE_COLORS[status]}`} />
        </div>
        <div>
          <p className="text-sm font-medium text-white">{partner.name || "Partner"}</p>
          <p className="text-xs text-muted">{PRESENCE_LABELS[status]}</p>
        </div>
      </CardContent>
    </Card>
  );
}
