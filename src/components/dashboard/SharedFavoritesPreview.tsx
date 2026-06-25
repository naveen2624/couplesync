import Link from "next/link";
import Image from "next/image";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function SharedFavoritesPreview({ items }: { items: { videoId: string; title: string; thumbnail: string }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Our Favorite Songs ❤️</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted">No shared favorites yet — favorite the same song to see it here.</p>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {items.slice(0, 6).map((item) => (
              <div key={item.videoId} className="w-24 shrink-0">
                <div className="relative h-24 w-24 overflow-hidden rounded-xl2">
                  <Image src={item.thumbnail} alt={item.title} fill className="object-cover" sizes="96px" />
                </div>
                <p className="mt-1.5 truncate text-xs font-medium">{item.title}</p>
              </div>
            ))}
          </div>
        )}
        <Link href="/favorites" className="mt-3 inline-block text-xs text-pink-soft hover:underline">
          View all favorites →
        </Link>
      </CardContent>
    </Card>
  );
}
