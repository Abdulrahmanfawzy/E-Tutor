import { Button } from "@/components/ui/button";
import type { CourseOverview } from "../types/course-types";
import { ArrowLeft, Clock, Folder, PlayCircle } from "lucide-react";
import { MetaItem } from "./meta-item";
import Link from "next/link";
import { CourseReviewDialog } from "./course-review-dialog";


interface PlayerTopBarProps {
  course: CourseOverview;
  courseSlug: string;
  onNextLecture?: () => void;
  hasNextLecture?: boolean;
}

export function PlayerTopBar({
  course,
  courseSlug,
  onNextLecture,
  hasNextLecture = false,
}: PlayerTopBarProps) {
  return (
    <header className="flex flex-col gap-4 bg-slate-50 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 md:px-6">
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <Link
          href="/"
          aria-label="Back"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white shadow-sm transition-colors hover:bg-slate-100"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0 space-y-1">
          <h1 className="line-clamp-2 break-words text-sm font-medium text-slate-900 sm:line-clamp-1">
            {course.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 sm:gap-x-4 sm:text-[11px]">
            <MetaItem icon={Folder} iconClassName="text-orange-500" label={`${course.sectionsCount} Sections`} />
            <MetaItem icon={PlayCircle} iconClassName="text-violet-600" label={`${course.lecturesCount} lectures`} />
            <MetaItem icon={Clock} iconClassName="text-orange-400" label={course.totalDuration} />
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 sm:w-auto sm:flex sm:gap-3">
        <CourseReviewDialog courseSlug={courseSlug} />
        <Button
          onClick={onNextLecture}
          disabled={!hasNextLecture}
          className="w-full rounded-sm bg-orange-500 px-3 text-xs font-medium text-white hover:bg-orange-600 sm:w-auto sm:px-5"
        >
          Next Lecture
        </Button>
      </div>
    </header>
  );
}
