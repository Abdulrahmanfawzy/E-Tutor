import { Progress } from "@/components/ui/progress";
import { SectionItem } from "./section-item";
import { CourseSection } from "../types/course-types";


interface CourseContentsProps {
  sections: CourseSection[];
  completedPercent: number;
  onSelectLecture?: (lectureId: string) => void;
  onCompleteLecture?: (lectureId: string) => void;
  completingLectureIds: ReadonlySet<string>;
}

export function CourseContents({
  sections,
  completedPercent,
  onSelectLecture,
  onCompleteLecture,
  completingLectureIds,
}: CourseContentsProps) {
  return (
    <aside className="min-w-0 space-y-3 sm:space-y-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">Course Contents</h2>
          <span className="text-[11px] font-medium text-green-500 sm:text-xs">{completedPercent}% Completed</span>
        </div>
        <Progress value={completedPercent} className="h-1 bg-slate-200 [&>div]:bg-green-500" />
      </div>

      <div className="overflow-hidden rounded-sm border border-slate-200">
        {sections.map((section) => (
          <SectionItem
            key={section.id}
            section={section}
            onSelectLecture={onSelectLecture}
            onCompleteLecture={onCompleteLecture}
            completingLectureIds={completingLectureIds}
          />
        ))}
      </div>
    </aside>
  );
}
