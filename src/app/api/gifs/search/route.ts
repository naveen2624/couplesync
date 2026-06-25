import { NextRequest, NextResponse } from "next/server";

/** GIF search via Tenor v2. Requires TENOR_API_KEY (free key at tenor.com/developer). */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "love";
  const apiKey = process.env.TENOR_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "TENOR_API_KEY is not configured", results: [] }, { status: 200 });

  const res = await fetch(
    `https://tenor.googleapis.com/v2/search?q=${encodeURIComponent(q)}&key=${apiKey}&limit=16&media_filter=tinygif`
  );
  const data = await res.json();
  const results = (data.results || []).map((r: any) => ({
    id: r.id,
    url: r.media_formats?.tinygif?.url,
    preview: r.media_formats?.tinygif?.url,
  }));
  return NextResponse.json({ results });
}
