import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LectureDetails } from "../types/Lecture-types";


type LectureMetaBarProps = Pick<LectureDetails, "watchersCount" | "watcherAvatars" | "lastUpdated" | "commentsCount">;

export function LectureMetaBar({ watchersCount, watcherAvatars, lastUpdated, commentsCount }: LectureMetaBarProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-100 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
      <div className="flex items-center gap-3">
        <div className="flex -space-x-2">
          {watcherAvatars.map((src, i) => (
            <Avatar key={i} className="size-7 ring-2 ring-white">
              <AvatarImage src={src} alt="" className="object-cover" />
              <AvatarFallback />
            </Avatar>
          ))}
        </div>
        <div className="leading-tight">
          <p className="text-xs font-semibold text-slate-900">{watchersCount}</p>
          <p className="text-[10px] text-slate-400">Students watching</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] text-slate-400 sm:gap-x-6 sm:text-[11px]">
        <span className="break-words">Last updated: <b className="font-medium text-slate-700">{lastUpdated}</b></span>
        <span>Comments: <b className="font-medium text-slate-700">{commentsCount}</b></span>
      </div>
    </div>
  );
}
