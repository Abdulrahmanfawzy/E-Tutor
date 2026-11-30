"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "@/i18n/navigation";
import { CourseContents } from "./course-constants";
import { CommentsSection } from "./comments";
import { LectureMetaBar } from "./Lecture-Meta";
import { LectureTabs } from "./Lecture-tabs";
import { PlayerTopBar } from "./player-top-bar";
import { VideoPlayer } from "./video-player";
import type { CourseOverview, CourseSection, Lecture, PlaybackState } from "../types/course-types";
import type { LectureDetails, ContentBlock } from "../types/Lecture-types";
import type {
  CoursePlayerApiData,
  LearningLectureApiData,
  LearningMediaUrl,
} from "../types/api-types";

interface WatchCourseViewProps {
  coursePlayer: CoursePlayerViewData;
  initialLecture: LearningLectureApiData | null;
  initialLectureId: string | null;
  initialLectureError?: string | null;
}

type CoursePlayerViewData = Pick<
    CoursePlayerApiData,
    "course" | "progress_percent" | "sections"
  >;

function formatDuration(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${safeSeconds}s`;
}

function formatLectureDuration(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function formatFileSize(size: number | string | null | undefined): string {
  if (typeof size === "string") return size;
  if (typeof size !== "number" || size <= 0) return "";
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function toText(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function mapNotes(notes: string | null): ContentBlock[] {
  if (!notes) return [];

  const text = toText(notes);
  return text
    ? text
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .map((paragraph) => ({
          type: "paragraph" as const,
          segments: [{ text: paragraph }],
        }))
    : [];
}

function formatDate(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function mapCourseOverview(
  player: CoursePlayerViewData,
  progressPercent = player.progress_percent,
): CourseOverview {
  return {
    title: player.course.title,
    sectionsCount: player.course.sections_count ?? player.sections.length,
    lecturesCount: player.course.lectures_count,
    totalDuration: formatDuration(player.course.total_duration_seconds),
    completedPercent: progressPercent,
  };
}

function mapCourseSections(
  player: Pick<CoursePlayerApiData, "sections">,
  selectedLectureId: string | null,
  completedLectureIds: Set<string>,
): CourseSection[] {
  return player.sections.map((section) => {
    const completedCount = section.lectures.reduce(
      (count, lecture) =>
        count + (lecture.completed || completedLectureIds.has(String(lecture.id)) ? 1 : 0),
      0,
    );

    return {
      id: String(section.id),
      title: section.title,
      lecturesCount: section.lectures_count,
      duration: formatDuration(section.duration_seconds),
      progress: {
        percent: section.lectures_count
          ? Math.round((completedCount / section.lectures_count) * 100)
          : 0,
        finished: completedCount,
        total: section.lectures_count,
      },
      lectures: section.lectures.map((lecture) => {
        const id = String(lecture.id);
        return {
          id,
          title: lecture.title,
          duration: formatLectureDuration(lecture.duration_seconds),
          status: (lecture.completed || completedLectureIds.has(id)
            ? "completed"
            : id === selectedLectureId || (lecture.is_current && !selectedLectureId)
              ? "playing"
              : "idle") as Lecture["status"],
        };
      }),
    };
  });
}

function mapLectureDetails(lecture: LearningLectureApiData | null): LectureDetails {
  if (!lecture) {
    return {
      watchersCount: 0,
      watcherAvatars: [],
      lastUpdated: "—",
      commentsCount: 0,
      description: [],
      notes: [],
      notesUrl: null,
      attachments: [],
    };
  }

  return {
    watchersCount: lecture.watching_count,
    watcherAvatars: [],
    lastUpdated: formatDate(lecture.last_updated),
    commentsCount: lecture.comments_count,
    description: lecture.description ? [lecture.description] : [],
    notes: mapNotes(lecture.notes),
    notesUrl: lecture.has_notes_file
      ? `/api/learning/lectures/${encodeURIComponent(String(lecture.id))}/notes/download`
      : null,
    attachments: (lecture.attachments || []).map((attachment) => ({
      id: String(attachment.id),
      name: attachment.name,
      size: formatFileSize(attachment.size),
      url:
        `/api/learning/lectures/${encodeURIComponent(String(lecture.id))}` +
        `/attachments/${encodeURIComponent(String(attachment.id))}/download`,
    })),
  };
}

function mapPlayback(lecture: LearningLectureApiData | null): PlaybackState {
  return {
    lectureTitle: lecture?.title || "Select a lecture to start watching",
    videoUrl: lecture?.video_url,
    posterUrl: lecture?.video_thumbnail_url || "",
    currentTime: formatLectureDuration(lecture?.position_seconds || 0),
    duration: formatLectureDuration(lecture?.duration_seconds || 0),
    playedPercent:
      lecture?.duration_seconds
        ? Math.min(100, (lecture.position_seconds / lecture.duration_seconds) * 100)
        : 0,
    bufferedPercent: 0,
  };
}

function flattenLectureIds(
  player: Pick<CoursePlayerApiData, "sections">,
): string[] {
  return player.sections.flatMap((section) =>
    section.lectures.map((lecture) => String(lecture.id)),
  );
}

export function WatchCourseView({
  coursePlayer,
  initialLecture,
  initialLectureId,
  initialLectureError = null,
}: WatchCourseViewProps) {
  const { status: sessionStatus } = useSession();
  const router = useRouter();
  const [lecture, setLecture] = useState(initialLecture);
  const [selectedLectureId, setSelectedLectureId] = useState(initialLectureId);
  const [lectureError, setLectureError] = useState(initialLectureError);
  const [isLoadingLecture, setIsLoadingLecture] = useState(false);
  const [isRefreshingUrl, setIsRefreshingUrl] = useState(false);
  const [progressPercent, setProgressPercent] = useState(
    coursePlayer.progress_percent,
  );
  const [completedLectureIds, setCompletedLectureIds] = useState<Set<string>>(
    () =>
      new Set(
        coursePlayer.sections
          .flatMap((section) => section.lectures)
          .filter((item) => item.completed)
          .map((item) => String(item.id)),
      ),
  );
  const completedLectureIdsRef = useRef(completedLectureIds);
  const [completingLectureIds, setCompletingLectureIds] = useState<Set<string>>(
    () => new Set(),
  );
  const requestId = useRef(0);
  const latestPositionRef = useRef(initialLecture?.position_seconds || 0);
  const activeProgressLectureIdRef = useRef(
    initialLecture ? String(initialLecture.id) : "",
  );
  const lastProgressSavedAtRef = useRef(0);
  const completionInFlightRef = useRef(new Set<string>());

  useEffect(() => {
    if (sessionStatus !== "unauthenticated") return;

    requestId.current += 1;
    setLecture(null);
    setSelectedLectureId(null);
    latestPositionRef.current = 0;
    router.replace("/login");
  }, [router, sessionStatus]);

  const course = useMemo(
    () => mapCourseOverview(coursePlayer, progressPercent),
    [coursePlayer, progressPercent],
  );
  const sections = useMemo(
    () =>
      mapCourseSections(coursePlayer, selectedLectureId, completedLectureIds),
    [coursePlayer, selectedLectureId, completedLectureIds],
  );
  const lectureDetails = useMemo(() => mapLectureDetails(lecture), [lecture]);
  const playback = useMemo(() => mapPlayback(lecture), [lecture]);
  const lectureIds = useMemo(() => flattenLectureIds(coursePlayer), [coursePlayer]);
  const selectedIndex = selectedLectureId ? lectureIds.indexOf(selectedLectureId) : -1;
  const nextLectureId =
    lecture?.next_lecture_id != null
      ? String(lecture.next_lecture_id)
      : lectureIds[selectedIndex + 1] || null;

  const saveLectureProgress = async (
    lectureId: string,
    positionSeconds: number,
    force = false,
  ) => {
    if (activeProgressLectureIdRef.current !== lectureId) {
      activeProgressLectureIdRef.current = lectureId;
      lastProgressSavedAtRef.current = 0;
    }

    const now = Date.now();
    if (!force && now - lastProgressSavedAtRef.current < 10_000) return;

    lastProgressSavedAtRef.current = now;
    const safePosition = Math.max(0, Math.floor(positionSeconds));

    try {
      const response = await fetch(
        `/api/learning/lectures/${encodeURIComponent(lectureId)}/progress`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ position_seconds: safePosition }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string | null;
      } | null;

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Failed to save lecture progress.");
      }
    } catch (error) {
      console.error("Failed to save lecture progress:", error);
    }
  };

  const markLectureComplete = async (lectureId: string) => {
    if (
      completedLectureIdsRef.current.has(lectureId) ||
      completionInFlightRef.current.has(lectureId)
    ) {
      return;
    }

    completionInFlightRef.current.add(lectureId);
    setCompletingLectureIds((current) => new Set(current).add(lectureId));
    try {
      const response = await fetch(
        `/api/learning/lectures/${encodeURIComponent(lectureId)}/complete`,
        { method: "POST" },
      );
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string | null;
      } | null;

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Failed to complete this lecture.");
      }

      const nextCompletedIds = new Set(completedLectureIdsRef.current);
      nextCompletedIds.add(lectureId);
      completedLectureIdsRef.current = nextCompletedIds;
      setCompletedLectureIds(nextCompletedIds);

      const totalLectures = coursePlayer.course.lectures_count;
      const nextPercent = totalLectures
        ? Math.round((nextCompletedIds.size / totalLectures) * 100)
        : progressPercent;
      setProgressPercent((current) => Math.max(current, nextPercent));
    } catch (error) {
      console.error("Failed to complete lecture:", error);
    } finally {
      completionInFlightRef.current.delete(lectureId);
      setCompletingLectureIds((current) => {
        const next = new Set(current);
        next.delete(lectureId);
        return next;
      });
    }
  };

  const completeCurrentLecture = async (durationSeconds: number) => {
    if (!lecture) return;

    const lectureId = String(lecture.id);
    const finalPosition =
      Number.isFinite(durationSeconds) && durationSeconds > 0
        ? durationSeconds
        : Math.max(lecture.duration_seconds, latestPositionRef.current);
    latestPositionRef.current = finalPosition;
    await saveLectureProgress(lectureId, finalPosition, true);
    await markLectureComplete(lectureId);
  };

  const selectLecture = async (lectureId: string) => {
    if (lectureId === selectedLectureId && lecture) return;

    if (lecture) {
      void saveLectureProgress(
        String(lecture.id),
        latestPositionRef.current,
        true,
      );
    }

    const currentRequestId = ++requestId.current;
    setSelectedLectureId(lectureId);
    setLecture(null);
    setLectureError(null);
    setIsLoadingLecture(true);
    latestPositionRef.current = 0;
    activeProgressLectureIdRef.current = lectureId;
    lastProgressSavedAtRef.current = 0;

    try {
      const response = await fetch(
        `/api/learning/lectures/${encodeURIComponent(lectureId)}`,
        { cache: "no-store" },
      );
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string | null;
        data?: LearningLectureApiData;
      } | null;

      if (!response.ok || !payload?.success || !payload.data) {
        throw new Error(payload?.message || "Failed to load this lecture.");
      }

      if (currentRequestId === requestId.current) {
        latestPositionRef.current = payload.data.position_seconds || 0;
        setLecture(payload.data);
      }
    } catch (error) {
      if (currentRequestId === requestId.current) {
        setLectureError(
          error instanceof Error ? error.message : "Failed to load this lecture.",
        );
      }
    } finally {
      if (currentRequestId === requestId.current) {
        setIsLoadingLecture(false);
      }
    }
  };

  const refreshVideoUrl = async () => {
    if (!lecture) return;

    setIsRefreshingUrl(true);
    try {
      const response = await fetch(
        `/api/media/lectures/${encodeURIComponent(String(lecture.id))}/url`,
        { cache: "no-store" },
      );
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string | null;
        data?: LearningMediaUrl;
      } | null;

      if (!response.ok || !payload?.success || !payload.data?.url) {
        throw new Error(payload?.message || "Failed to refresh the video URL.");
      }

      setLecture((current) =>
        current
          ? {
              ...current,
              video_url: payload.data!.url,
              video_url_expires_at:
                payload.data!.expiresAt || current.video_url_expires_at,
            }
          : current,
      );
    } finally {
      setIsRefreshingUrl(false);
    }
  };

  const details = lectureDetails.description.length
    ? lectureDetails
    : { ...lectureDetails, description: ["Select a lecture to view its details."] };

  if (sessionStatus !== "authenticated") {
    return (
      <main className="flex min-h-[50vh] items-center justify-center px-4 py-12 text-center">
        <p role="status" className="text-sm text-slate-600">
          {sessionStatus === "unauthenticated"
            ? "Your session has ended. Redirecting to sign in..."
            : "Checking your session..."}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[1440px] bg-white">
      <PlayerTopBar
        course={course}
        courseSlug={coursePlayer.course.slug}
        hasNextLecture={Boolean(nextLectureId)}
        onNextLecture={() => {
          if (nextLectureId) void selectLecture(nextLectureId);
        }}
      />

      <div className="grid min-w-0 grid-cols-1 items-start gap-x-8 gap-y-6 px-3 py-4 sm:px-5 sm:py-6 xl:grid-cols-[minmax(0,1fr)_minmax(20rem,22rem)]">
        <section className="min-w-0 space-y-4 xl:col-start-1 xl:row-start-1">
          <VideoPlayer
            key={lecture?.id ?? "no-lecture"}
            playback={playback}
            startPositionSeconds={lecture?.position_seconds || 0}
            onVideoError={lecture ? refreshVideoUrl : undefined}
            onTimeUpdate={(positionSeconds) => {
              if (!lecture) return;
              const position = Math.floor(positionSeconds);
              latestPositionRef.current = position;
              void saveLectureProgress(String(lecture.id), position);
            }}
            onPause={(positionSeconds) => {
              if (!lecture) return;
              const position = Math.floor(positionSeconds);
              latestPositionRef.current = position;
              void saveLectureProgress(String(lecture.id), position, true);
            }}
            onEnded={(durationSeconds) => {
              void completeCurrentLecture(durationSeconds);
            }}
            isRefreshingUrl={isRefreshingUrl}
            emptyMessage={
              isLoadingLecture
                ? "Loading lecture..."
                : lectureError ||
                  (isRefreshingUrl ? "Refreshing video..." : "Video unavailable")
            }
          />
          {lectureError && (
            <p role="alert" className="text-sm text-red-600">
              {lectureError}
            </p>
          )}
          <h2 className="break-words text-lg font-semibold text-slate-900 sm:text-xl">
            {playback.lectureTitle}
          </h2>

          <LectureMetaBar
            watchersCount={lectureDetails.watchersCount}
            watcherAvatars={lectureDetails.watcherAvatars}
            lastUpdated={lectureDetails.lastUpdated}
            commentsCount={lectureDetails.commentsCount}
          />
        </section>

        <div className="min-w-0 xl:col-start-2 xl:row-span-2 xl:row-start-1">
          <CourseContents
            sections={sections}
            completedPercent={course.completedPercent}
            onSelectLecture={(lectureId) => void selectLecture(lectureId)}
            onCompleteLecture={(lectureId) => void markLectureComplete(lectureId)}
            completingLectureIds={completingLectureIds}
          />
        </div>

        <section className="min-w-0 xl:col-start-1 xl:row-start-2">
          <LectureTabs
            details={details}
            comments={
              <CommentsSection
                key={selectedLectureId ?? "no-lecture"}
                lectureId={selectedLectureId}
                totalCount={lectureDetails.commentsCount}
              />
            }
          />
        </section>
      </div>
    </main>
  );
}
