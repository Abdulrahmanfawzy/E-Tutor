import { getServerSession } from "next-auth";
import { connection } from "next/server";
import { authOptions } from "@/lib/auth";
import { getStudentProfile } from "@/features/student-settings/api";
import type { StudentProfile } from "@/features/student-settings/types";
import StudentDashboardHeader from "./student-dashboard-header";

interface StudentDashboardLayoutProps {
    children: React.ReactNode;
}

export default async function StudentDashboardLayout({
    children,
}: StudentDashboardLayoutProps) {
    await connection();

    const session = await getServerSession(authOptions);
    let profile: StudentProfile | null = null;

    try {
        profile = await getStudentProfile();
    } catch (error) {
        console.error("Failed to load student profile for dashboard header:", error);
    }

    return (
        <main className="min-h-screen bg-white  ">
            <section className="relative h-[200px] bg-orange-50 pt-8 ">
                <div className="mx-auto w-full max-w-285 px-4 sm:px-6 lg:px-8">
                    <div className="translate-y-1/6">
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
                            actionHref="/become-instructor"
                        />
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-285 px-4 pb-8 pt-8 sm:px-6 lg:px-8">
                {children}
            </section>
        </main>
    );
}