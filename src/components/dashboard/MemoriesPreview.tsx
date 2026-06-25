import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export function MemoriesPreview({ items }: { items: { id: string; songTitle: string; text: string }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Memories</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {items.length === 0 ? (
          <p className="text-sm text-muted">Attach a memory to a song while listening together.</p>
        ) : (
          items.slice(0, 3).map((m) => (
            <div key={m.id} className="rounded-xl2 border border-white/10 p-3">
              <p className="text-xs font-semibold text-pink-soft">{m.songTitle}</p>
              <p className="mt-1 text-sm text-white/80">&ldquo;{m.text}&rdquo;</p>
            </div>
          ))
        )}
        <Link href="/memories" className="text-xs text-pink-soft hover:underline">
          View all memories →
        </Link>
      </CardContent>
    </Card>
  );
}
