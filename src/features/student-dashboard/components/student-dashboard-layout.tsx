import StudentDashboardHeader from "./student-dashboard-header";

interface StudentDashboardLayoutProps {
    children: React.ReactNode;
}

export default function StudentDashboardLayout({
    children,
}: StudentDashboardLayoutProps) {
    return (
        <main className="min-h-screen bg-white  ">
            <section className="relative h-[200px] bg-orange-50 pt-8 ">
                <div className="mx-auto w-full max-w-285 px-4 sm:px-6 lg:px-8">
                    <div className="translate-y-1/6">
                        <StudentDashboardHeader
                            name="Kevin Gilbert"
                            subtitle="Web Designer & Best-Selling Instructor"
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