import { cn } from "cn";
import {
  PlayCircle,
  MessageSquare,
  Users,
  BarChart3,
  Languages,
  Paperclip,
  Clock,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { Stats } from "@/features/instructor-courses/types/course-analytics";
type StatTileData = {
  labelKey: string;
  icon: LucideIcon;
  iconClassName: string;
};

const STAT_TILES: StatTileData[] = [
  {
    labelKey: "lectures",
    icon: PlayCircle,
    iconClassName: "bg-orange-50 text-orange-400",
  },
  {
    labelKey: "comments",

    icon: MessageSquare,
    iconClassName: "bg-purple-50 text-purple-400",
  },
  {
    labelKey: "students",
    icon: Users,
    iconClassName: "bg-red-50 text-red-400",
  },
  {
    labelKey: "level",
    icon: BarChart3,
    iconClassName: "bg-green-50 text-green-400",
  },
  {
    labelKey: "language",
    icon: Languages,
    iconClassName: "bg-gray-50 text-gray-700",
  },
  {
    labelKey: "files",
    icon: Paperclip,
    iconClassName: "bg-orange-50 text-orange-400",
  },
  {
    labelKey: "hours",
    icon: Clock,
    iconClassName: "bg-purple-50 text-purple-400",
  },
  {
    labelKey: "viewed",
    icon: Trophy,
    iconClassName: "bg-gray-50 text-gray-700",
  },
];

type StatTileProps = StatTileData & {
  value: string | number;
  detail?: string;
};



function StatTile({
  labelKey,
  value,
  icon: Icon,
  iconClassName,
  detail,
}: StatTileProps) {

  const t = useTranslations("instructorCourseDetails.stats");
  return (
    <div className="flex items-center gap-4 bg-white p-5 rounded-lg ">
      <div className={cn("flex h-12 w-12 items-center justify-center", iconClassName)}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-xl ">{value}</p>
          <p className="text-label-md text-muted-foreground">{t(labelKey)}</p>
       {detail && <span>{detail}</span> }
      </div>
    </div>
  );
}

export default function StatTiles({stats}:{stats:Stats}) {

  const courseStatTiles={
    lectures: stats.lectures_count,
    comments :stats.comments_count,
    students: stats.students_count,
  level: stats.level,
  language: stats.language,
  files: stats.attachments_count,
  hours: stats.total_hours,
  viewed: stats.views_count,
  }
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {STAT_TILES.map((statTile) => (
        <StatTile key={statTile.labelKey} {...statTile} 
        value={courseStatTiles[statTile.labelKey as keyof typeof courseStatTiles]}
        />
      ))}
    </div>
  );
}




