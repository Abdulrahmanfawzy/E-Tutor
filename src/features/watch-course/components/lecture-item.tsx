import { cn } from "@/lib/utils";
import { Check, LoaderCircle, Pause, Play } from "lucide-react";
import type { Lecture } from "../types/course-types";

interface LectureItemProps {
  lecture: Lecture;
  onSelect?: (lectureId: string) => void;
  onComplete?: (lectureId: string) => void;
  isCompleting?: boolean;
}

export function LectureItem({
  lecture,
  onSelect,
  onComplete,
  isCompleting = false,
}: LectureItemProps) {
  const { id, title, duration, status } = lecture;
  const isPlaying = status === "playing";
  const isCompleted = status === "completed";
  const StatusIcon = isPlaying ? Pause : Play;

  return (
    <li className="flex w-full items-stretch text-xs text-slate-500">
      <button
        type="button"
        role="checkbox"
        aria-checked={isCompleted}
        aria-label={isCompleted ? `${title} completed` : `Mark ${title} as complete`}
        disabled={isCompleted || isCompleting}
        onClick={() => onComplete?.(id)}
        className={cn(
          "flex shrink-0 items-center justify-center px-3 transition-colors hover:bg-orange-50/60 disabled:cursor-default",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-slate-300 bg-white",
            isCompleted && "border-orange-500 bg-orange-500 text-white",
            isCompleting && "border-orange-400 text-orange-500",
          )}
        >
          {isCompleted ? (
            <Check className="size-3" />
          ) : isCompleting ? (
            <LoaderCircle className="size-3 animate-spin" />
          ) : null}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onSelect?.(id)}
        aria-current={isPlaying ? "true" : undefined}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3 px-1 py-3 pr-4 text-left transition-colors hover:bg-orange-50/60",
          isPlaying && "bg-orange-50 font-medium text-slate-900",
        )}
      >
        <span className="flex-1 truncate">{title}</span>
        <span className="flex shrink-0 items-center gap-1.5">
          <StatusIcon
            className={cn(
              "size-3 fill-current",
              isPlaying ? "text-slate-900" : "text-slate-400",
            )}
          />
          {duration}
        </span>
      </button>
    </li>
  );
}
