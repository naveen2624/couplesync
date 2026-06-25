import { AccessToken } from "livekit-server-sdk";

/**
 * Issues a short-lived LiveKit access token scoping a user to one room.
 * Requires LIVEKIT_API_KEY / LIVEKIT_API_SECRET / LIVEKIT_URL in .env
 * (create a free project at cloud.livekit.io).
 */
export async function createLiveKitToken(opts: {
  roomName: string;
  userId: string;
  userName: string;
}) {
  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!apiKey || !apiSecret) throw new Error("LiveKit credentials are not configured");

  const at = new AccessToken(apiKey, apiSecret, {
    identity: opts.userId,
    name: opts.userName,
    ttl: "10m",
  });

  at.addGrant({
    room: opts.roomName,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return await at.toJwt();
}
