
"use client";

import { useRef, useState } from "react";
import ReactPlayer from "react-player";
import type { PlaybackState } from "../types/course-types";

interface VideoPlayerProps {
  playback: Pick<PlaybackState, "lectureTitle" | "posterUrl" | "videoUrl">;
  onVideoError?: () => Promise<void>;
  onTimeUpdate?: (positionSeconds: number) => void;
  onPause?: (positionSeconds: number) => void;
  onEnded?: (durationSeconds: number) => void;
  startPositionSeconds?: number;
  emptyMessage?: string;
  isRefreshingUrl?: boolean;
}

export function VideoPlayer({
  playback,
  onVideoError,
  onTimeUpdate,
  onPause,
  onEnded,
  startPositionSeconds = 0,
  emptyMessage = "Video unavailable",
  isRefreshingUrl = false,
}: VideoPlayerProps) {
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const currentPositionRef = useRef(Math.max(0, startPositionSeconds));

  const handleVideoError = async () => {
    try {
      if (!onVideoError) {
        throw new Error("The video could not be played.");
      }
      await onVideoError();
      setRefreshError(null);
    } catch (error) {
      setRefreshError(
        error instanceof Error ? error.message : "Failed to refresh the video URL.",
      );
    }
  };

  return (
    <div className="relative aspect-video w-full min-w-0 overflow-hidden rounded-lg bg-black sm:rounded-xl">
      {playback.videoUrl ? (
        <>
          <ReactPlayer
            key={playback.videoUrl}
            src={playback.videoUrl}
            title={playback.lectureTitle}
            poster={playback.posterUrl}
            controls
            playsInline
            preload="metadata"
            width="100%"
            height="100%"
            className="absolute inset-0"
            onLoadedMetadata={(event) => {
              const media = event.currentTarget;
              if (
                currentPositionRef.current > 0 &&
                Math.abs(media.currentTime - currentPositionRef.current) > 1
              ) {
                media.currentTime = currentPositionRef.current;
              }
            }}
            onTimeUpdate={(event) => {
              const positionSeconds = event.currentTarget.currentTime;
              currentPositionRef.current = positionSeconds;
              onTimeUpdate?.(positionSeconds);
            }}
            onPause={(event) => {
              const positionSeconds = event.currentTarget.currentTime;
              currentPositionRef.current = positionSeconds;
              onPause?.(positionSeconds);
            }}
            onEnded={(event) => {
              const durationSeconds = event.currentTarget.duration;
              currentPositionRef.current = durationSeconds;
              onEnded?.(durationSeconds);
            }}
            onError={() => {
              void handleVideoError();
            }}
          />
          {(isRefreshingUrl || refreshError) && (
            <div
              className="absolute inset-x-0 bottom-0 bg-black/75 px-4 py-2 text-center text-xs text-white"
              role={refreshError ? "alert" : "status"}
            >
              {refreshError || "Refreshing video..."}
            </div>
          )}
        </>
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center bg-cover bg-center"
          role="status"
          aria-label={`${playback.lectureTitle}: video unavailable`}
          style={{
            backgroundImage: playback.posterUrl
              ? `linear-gradient(rgb(0 0 0 / 35%), rgb(0 0 0 / 55%)), url("${playback.posterUrl}")`
              : undefined,
          }}
        >
          <p className="px-4 text-center text-sm text-white">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
}
