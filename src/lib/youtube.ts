const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";
const YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos";

export type YoutubeResult = {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  duration: number; // seconds
};

function parseIsoDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const [, h, m, s] = match;
  return (Number(h || 0) * 3600) + (Number(m || 0) * 60) + Number(s || 0);
}

/**
 * Searches YouTube for songs/playlists/artists and enriches results with
 * duration (search.list doesn't return it — needs a second videos.list call).
 * Requires YOUTUBE_API_KEY in .env (enable "YouTube Data API v3" in Google Cloud Console).
 */
export async function searchYoutube(query: string, type: "video" | "playlist" = "video"): Promise<YoutubeResult[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YOUTUBE_API_KEY is not configured");

  const searchParams = new URLSearchParams({
    key: apiKey,
    q: query,
    part: "snippet",
    type,
    maxResults: "15",
    videoCategoryId: type === "video" ? "10" : "", // 10 = Music
  });

  const searchRes = await fetch(`${YOUTUBE_SEARCH_URL}?${searchParams.toString()}`);
  if (!searchRes.ok) throw new Error(`YouTube search failed: ${searchRes.status}`);
  const searchData = await searchRes.json();

  const items = (searchData.items || []) as any[];
  if (type === "playlist") {
    return items.map((item) => ({
      videoId: item.id.playlistId,
      title: item.snippet.title,
      channelTitle: item.snippet.channelTitle,
      thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
      duration: 0,
    }));
  }

  const videoIds = items.map((item) => item.id.videoId).filter(Boolean).join(",");
  if (!videoIds) return [];

  const detailsRes = await fetch(
    `${YOUTUBE_VIDEOS_URL}?key=${apiKey}&id=${videoIds}&part=contentDetails,snippet`
  );
  const detailsData = await detailsRes.json();
  const durationMap = new Map<string, number>(
    (detailsData.items || []).map((d: any) => [d.id, parseIsoDuration(d.contentDetails.duration)])
  );

  return items.map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
    duration: durationMap.get(item.id.videoId) || 0,
  }));
}
