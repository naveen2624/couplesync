import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function RecentlyPlayed({ items }: { items: { videoId: string; title: string; artist: string | null; thumbnail: string }[] }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recently Played</CardTitle>
      </CardHeader>
      <CardContent className="flex gap-3 overflow-x-auto pb-1">
        {items.map((item) => (
          <div key={item.videoId} className="w-28 shrink-0">
            <div className="relative h-28 w-28 overflow-hidden rounded-xl2">
              <Image src={item.thumbnail} alt={item.title} fill className="object-cover" sizes="112px" />
            </div>
            <p className="mt-1.5 truncate text-xs font-medium text-white">{item.title}</p>
            <p className="truncate text-[11px] text-muted">{item.artist}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
