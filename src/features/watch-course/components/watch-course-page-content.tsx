import Link from "next/link";
import {
  getCoursePlayer,
  getLearningLecture,
  LearningApiError,
} from "../api/course-player-api";
import type { LearningLectureApiData } from "../types/api-types";
import { WatchCourseView } from "./watch-course-view";

interface WatchCoursePageContentProps {
  courseSlug?: string;
  lectureId?: string;
  locale: string;
}

export async function WatchCoursePageContent({
  courseSlug,
  lectureId,
  locale,
}: WatchCoursePageContentProps) {
  if (!courseSlug) {
    return (
      <main className="app-container px-4 py-16">
        <p role="alert" className="text-center text-sm text-slate-600">
          This course link is missing its course slug.
        </p>
      </main>
    );
  }

  try {
    const coursePlayer = await getCoursePlayer(courseSlug);
    const firstLecture = coursePlayer.sections
      .flatMap((section) => section.lectures)
      .find((lecture) => lecture.is_current);
    const firstAvailableLecture = coursePlayer.sections
      .flatMap((section) => section.lectures)[0];
    const initialLectureId =
      lectureId ||
      (coursePlayer.resume_lecture_id != null
        ? String(coursePlayer.resume_lecture_id)
        : null) ||
      (firstLecture ? String(firstLecture.id) : null) ||
      (firstAvailableLecture ? String(firstAvailableLecture.id) : null);

    if (!initialLectureId) {
      return (
        <main className="app-container px-4 py-16">
          <p role="status" className="text-center text-sm text-slate-600">
            This course does not have any lectures yet.
          </p>
        </main>
      );
    }

    let initialLecture: LearningLectureApiData | null = null;
    let initialLectureError: string | null = null;

    try {
      initialLecture = await getLearningLecture(initialLectureId);
    } catch (error) {
      initialLectureError =
        error instanceof Error ? error.message : "Failed to load the lecture.";
    }

    return (
      <WatchCourseView
        coursePlayer={{
          course: coursePlayer.course,
          progress_percent: coursePlayer.progress_percent,
          sections: coursePlayer.sections,
        }}
        initialLecture={initialLecture}
        initialLectureId={initialLectureId}
        initialLectureError={initialLectureError}
      />
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load this course.";
    const needsSignIn = error instanceof LearningApiError && error.status === 401;

    return (
      <main className="app-container flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
        <p role="alert" className="max-w-lg text-sm text-slate-600">
          {message}
        </p>
        {needsSignIn && (
          <Link
            href={`/${locale}/login`}
            className="rounded-sm bg-orange-500 px-5 py-2 text-sm font-medium text-white hover:bg-orange-600"
          >
            Sign in
          </Link>
        )}
      </main>
    );
  }
}
