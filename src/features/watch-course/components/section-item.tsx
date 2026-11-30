import { CheckCheck, ChevronDown, Clock, PlayCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CourseSection } from "../types/course-types";
import { MetaItem } from "./meta-item";
import { LectureItem } from "./lecture-item";


interface SectionItemProps {
  section: CourseSection;
  onSelectLecture?: (lectureId: string) => void;
  onCompleteLecture?: (lectureId: string) => void;
  completingLectureIds: ReadonlySet<string>;
}

export function SectionItem({
  section,
  onSelectLecture,
  onCompleteLecture,
  completingLectureIds,
}: SectionItemProps) {
  const { title, lecturesCount, duration, progress, lectures } = section;

  return (
    <Collapsible defaultOpen={Boolean(lectures?.length)} className="group border-b border-slate-200 last:border-b-0">
      <CollapsibleTrigger className="flex w-full min-w-0 items-start gap-2 px-3 py-3 text-left text-xs text-slate-900 group-data-[state=open]:bg-slate-100 group-data-[state=open]:text-orange-500 sm:items-center sm:gap-3 sm:px-4 sm:py-3.5">
        <ChevronDown className="mt-0.5 size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180 sm:mt-0" />
        <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
        <span className="ml-auto flex max-w-[62%] shrink-0 flex-wrap justify-end gap-x-2 gap-y-1 text-[9px] text-slate-500 sm:max-w-none sm:gap-x-3 sm:text-[11px]">
          <MetaItem icon={PlayCircle} iconClassName="text-violet-600" label={`${lecturesCount} lectures`} />
          <MetaItem icon={Clock} iconClassName="text-orange-400" label={duration} />
          {progress && (
            <MetaItem
              icon={CheckCheck}
              iconClassName="text-green-500"
              label={`${progress.percent}% (${progress.finished}/${progress.total})`}
            />
          )}
        </span>
      </CollapsibleTrigger>

      {lectures && (
        <CollapsibleContent>
          <ul>
            {lectures.map((lecture) => (
              <LectureItem
                key={lecture.id}
                lecture={lecture}
                onSelect={onSelectLecture}
                onComplete={onCompleteLecture}
                isCompleting={completingLectureIds.has(lecture.id)}
              />
            ))}
          </ul>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}
