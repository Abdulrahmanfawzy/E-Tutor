import { BookOpen, CheckSquare, Trophy, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { StudentDashboardStats } from "../../types/student-dashboard.types";
import DashboardStatCard, {
    type DashboardStatTile,
} from "./dashboard-stat-card";

interface DashboardStatsProps {
    stats: StudentDashboardStats;
}

export default async function DashboardStats({ stats }: DashboardStatsProps) {
    const t = await getTranslations("studentDashboard");

    const tiles: DashboardStatTile[] = [
        {
            id: "enrolled",
            title: t("stats.enrolled"),
            value: stats.enrolled_courses,
            icon: BookOpen,
            iconColor: "text-[#FF6636]",
            bgColor: "bg-[#FFF0EB]",
        },
        {
            id: "active",
            title: t("stats.active"),
            value: stats.active_courses,
            icon: CheckSquare,
            iconColor: "text-[#635BFF]",
            bgColor: "bg-[#EDEBFF]",
        },
        {
            id: "completed",
            title: t("stats.completed"),
            value: stats.completed_courses,
            icon: Trophy,
            iconColor: "text-green-500",
            bgColor: "bg-[#E1F6E5]",
        },
        {
            id: "instructors",
            title: t("stats.instructors"),
            value: stats.course_instructors,
            icon: Users,
            iconColor: "text-orange-500",
            bgColor: "bg-[#FFF2E5]",
        },
    ];

    return (
        <section className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
                {t("title")}
            </h2>

            <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
                {tiles.map((stat) => (
                    <DashboardStatCard key={stat.id} stat={stat} />
                ))}
            </div>
        </section>
    );
}
