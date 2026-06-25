import { NextRequest, NextResponse } from "next/server";
import { searchYoutube } from "@/lib/youtube";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  const type = (req.nextUrl.searchParams.get("type") as "video" | "playlist") || "video";
  if (!q) return NextResponse.json({ error: "Missing query" }, { status: 400 });

  try {
    const results = await searchYoutube(q, type);
    return NextResponse.json({ results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
