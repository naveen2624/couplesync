import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { SyncPulse } from "@/components/shared/SyncPulse";
import { daysTogether } from "@/lib/utils";

export function CoupleHeader({
  userA,
  userB,
  anniversaryDate,
}: {
  userA: { name: string | null; image: string | null };
  userB: { name: string | null; image: string | null } | null;
  anniversaryDate: Date | string | null;
}) {
  const days = daysTogether(anniversaryDate);

  return (
    <div className="glass flex items-center gap-4 rounded-xl3 p-5">
      <div className="flex items-center -space-x-3">
        <Avatar className="h-14 w-14 ring-bg">
          <AvatarImage src={userA.image || undefined} />
          <AvatarFallback>{userA.name?.[0] || "Y"}</AvatarFallback>
        </Avatar>
        <Avatar className="h-14 w-14 ring-bg">
          <AvatarImage src={userB?.image || undefined} />
          <AvatarFallback>{userB?.name?.[0] || "?"}</AvatarFallback>
        </Avatar>
      </div>
      <div className="flex-1">
        {days !== null ? (
          <p className="font-display text-lg font-semibold">
            Together for <span className="text-gradient">{days} Days</span> ❤️
          </p>
        ) : (
          <p className="font-display text-lg font-semibold">
            {userA.name} & {userB?.name || "Partner"}
          </p>
        )}
        <SyncPulse size="sm" className="mt-1.5" />
      </div>
    </div>
  );
}
