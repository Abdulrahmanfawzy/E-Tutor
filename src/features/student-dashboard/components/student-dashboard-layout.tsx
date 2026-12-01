import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getStudentProfile } from "@/features/student-settings/api";
import type { StudentProfile } from "@/features/student-settings/types";
import StudentDashboardHeader from "./student-dashboard-header";
import StudentDashboardNavigation from "./student-dashboard-navigation";

interface StudentDashboardLayoutProps {
    children: React.ReactNode;
}

export default function StudentDashboardLayout({
    children,
}: StudentDashboardLayoutProps) {
    return (
        <main className="min-h-screen bg-white  ">
            <section className="relative h-50 bg-orange-50 pt-8 ">
                <div className="mx-auto w-full max-w-285 px-4 sm:px-6 lg:px-8">
                    <div className="translate-y-1/6">
                        <Suspense fallback={<StudentDashboardHeaderFallback />}>
                            <StudentDashboardHeaderContent />
                        </Suspense>
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-285 px-4 pb-8 pt-8 sm:px-6 lg:px-8">
                {children}
            </section>
        </main>
    );
}

async function StudentDashboardHeaderContent() {
    const session = await getServerSession(authOptions);
    let profile: StudentProfile | null = null;

    try {
        profile = await getStudentProfile();
    } catch (error) {
        console.error("Failed to load student profile for dashboard header:", error);
    }

    return (
        <StudentDashboardHeader
            name={
                profile?.name?.trim() ||
                session?.user?.name?.trim() ||
                ""
            }
            subtitle={profile?.headline?.trim() ?? ""}
            image={
                profile?.avatar_url ||
                session?.user?.image ||
                null
            }
            actionLabel="Become Instructor"
            actionHref="/instructor"
        />
    );
}

function StudentDashboardHeaderFallback() {
    return (
        <section className="relative z-10 border border-orange-100 bg-white">
            <div className="flex flex-col justify-between gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-6 sm:py-7 lg:px-8">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                    <div className="size-14 shrink-0 animate-pulse rounded-full bg-gray-100 sm:size-16" />
                    <div className="space-y-2">
                        <div className="h-4 w-32 animate-pulse rounded-sm bg-gray-100" />
                        <div className="h-3 w-44 animate-pulse rounded-sm bg-gray-100" />
                    </div>
                </div>
                <div className="h-11 w-full animate-pulse rounded-sm bg-[#FFF0EB] sm:w-44" />
            </div>
            <div className="border-t border-orange-100">
                <StudentDashboardNavigation />
            </div>
        </section>
    );
}