"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { loadYoutubeIframeApi } from "@/lib/youtube-client";
import type { PlayerHandle } from "@/hooks/useRoomSync";

type Props = {
  videoId: string | null;
  onLocalPlay?: (positionMs: number) => void;
  onLocalPause?: (positionMs: number) => void;
  onEnded?: () => void;
  ignoreNextRef: React.MutableRefObject<boolean>;
};

/**
 * Renders the actual YouTube player. Each device plays the video directly
 * through YouTube's own iframe — CoupleSync only synchronizes play/pause/seek
 * *events* between the two players, it never re-streams audio/video.
 */
export const YouTubePlayer = forwardRef<PlayerHandle, Props>(function YouTubePlayer(
  { videoId, onLocalPlay, onLocalPause, onEnded, ignoreNextRef },
  ref
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerInstanceRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useImperativeHandle(ref, () => ({
    playVideo: () => playerInstanceRef.current?.playVideo(),
    pauseVideo: () => playerInstanceRef.current?.pauseVideo(),
    seekTo: (seconds: number) => playerInstanceRef.current?.seekTo(seconds, true),
    getCurrentTime: () => playerInstanceRef.current?.getCurrentTime() ?? 0,
  }));

  useEffect(() => {
    let mounted = true;
    loadYoutubeIframeApi().then(() => {
      if (!mounted || !containerRef.current || playerInstanceRef.current) return;
      playerInstanceRef.current = new window.YT.Player(containerRef.current, {
        height: "100%",
        width: "100%",
        videoId: videoId || undefined,
        playerVars: { playsinline: 1, controls: 0, modestbranding: 1, rel: 0 },
        events: {
          onReady: () => setReady(true),
          onStateChange: (e: any) => {
            if (ignoreNextRef.current) {
              ignoreNextRef.current = false;
              return;
            }
            const positionMs = (playerInstanceRef.current?.getCurrentTime() ?? 0) * 1000;
            if (e.data === window.YT.PlayerState.PLAYING) onLocalPlay?.(positionMs);
            if (e.data === window.YT.PlayerState.PAUSED) onLocalPause?.(positionMs);
            if (e.data === window.YT.PlayerState.ENDED) onEnded?.();
          },
        },
      });
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready && videoId && playerInstanceRef.current?.loadVideoById) {
      ignoreNextRef.current = true;
      playerInstanceRef.current.loadVideoById(videoId);
    }
  }, [ready, videoId, ignoreNextRef]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl3 bg-black">
      <div ref={containerRef} className="h-full w-full" />
      {!videoId && (
        <div className="absolute inset-0 flex items-center justify-center bg-couple-gradient-soft text-sm text-muted">
          Add a song to start listening together
        </div>
      )}
    </div>
  );
});
