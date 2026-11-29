import AccessDenied from "@/components/common/access-denied";
import { authOptions } from "@/lib/auth";
import { redirect } from "@/i18n/navigation";
import { resolveAppRole } from "@/lib/permissions/roles";
import { getStudentDashboard } from "@/features/student-dashboard/api/dashboard.api";
import DashboardStats from "@/features/student-dashboard/dashboard/components/dashboard-stats";
import MyLearningSection from "@/features/student-dashboard/dashboard/components/my-learning-section";
import type { StudentDashboardData } from "@/features/student-dashboard/types/student-dashboard.types";
import { mapInProgressCourses } from "@/features/student-dashboard/utils/dashboard.mapper";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
import { connection } from "next/server";

const EMPTY_STATS: StudentDashboardData["stats"] = {
    enrolled_courses: 0,
    active_courses: 0,
    completed_courses: 0,
    course_instructors: 0,
};

export default async function StudentDashboardPage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    // This page is per-user; exclude it from prerendering under Cache Components.
    await connection();

    const { locale } = await params;
    const session = await getServerSession(authOptions);
    const role = resolveAppRole(session?.user);

    if (role === "guest") {
        redirect({ href: "/login", locale });
    }

    if (role === "admin") {
        const permissionsT = await getTranslations("Permissions");
        return (
            <AccessDenied
                message={permissionsT("adminStudentAreaNotAllowed")}
            />
        );
    }

    const t = await getTranslations("studentDashboard");

    let dashboard: StudentDashboardData | null = null;
    try {
        dashboard = (await getStudentDashboard()).data;
    } catch (error) {
        console.error("Failed to load student dashboard:", error);
    }

    const firstName =
        session?.user?.name?.trim().split(/\s+/)[0] || t("student");
    const courses = dashboard
        ? mapInProgressCourses(dashboard.in_progress)
        : [];

    return (
        <div className="space-y-8 mt-7">
            {!dashboard && (
                <p className="rounded-sm bg-red-50 px-4 py-3 text-sm text-red-600">
                    {t("loadError")}
                </p>
            )}

            {/* Dashboard Statistics */}
            <DashboardStats stats={dashboard?.stats ?? EMPTY_STATS} />

            {/* My Learning Courses */}
            <MyLearningSection courses={courses} firstName={firstName} />
        </div>
    );
}
