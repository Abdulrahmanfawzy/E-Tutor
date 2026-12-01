import { Suspense } from "react";
import { requestStudentTeachers } from "@/api/student-teachers";
import { InstructorsGrid } from "@/features/student-teachers/components/instrucor-grid";
import { InstructorsFilters } from "@/features/student-teachers/components/instructors-filter";
import { courseFilterOptions } from "@/features/student-teachers/constants/instructors";
import type { SelectOption } from "@/features/student-teachers/types/instructors";
import { SectionHeading } from "@/features/watch-course/components/heading-comments";
import { InstructorsPagination } from "@/features/student-teachers/components/instructors-pagination";

interface InstructorsPageProps {
  searchParams: Promise<{ page?: string | string[] }>;
}

export default function InstructorsPage({ searchParams }: InstructorsPageProps) {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <Suspense fallback={<TeachersLoading />}>
          <StudentTeachersContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function StudentTeachersContent({ searchParams }: InstructorsPageProps) {
  const params = await searchParams;
  const requestedPage = Number(
    Array.isArray(params.page) ? params.page[0] : params.page,
  );
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const teachersPage = await requestStudentTeachers({
    sort: "name",
    page,
    perPage: 8,
  });

  if (!teachersPage) {
    return (
      <p className="py-16 text-center text-sm text-slate-500">
        Sign in to view your teachers.
      </p>
    );
  }

  const teacherFilterOptions: SelectOption[] = [
    { value: "all", label: "All Teachers" },
    ...teachersPage.instructors.map(({ id, name }) => ({ value: id, label: name })),
  ];

  return (
    <>
      <SectionHeading title="Instructors" count={teachersPage.total} />
      <InstructorsFilters
        courseOptions={courseFilterOptions}
        teacherOptions={teacherFilterOptions}
      />
      <InstructorsGrid instructors={teachersPage.instructors} />
      <InstructorsPagination
        currentPage={teachersPage.currentPage}
        totalPages={teachersPage.totalPages}
      />
    </>
  );
}

function TeachersLoading() {
  return (
    <div className="space-y-6" aria-label="Loading teachers">
      <div className="h-9 w-48 animate-pulse rounded-sm bg-slate-100" />
      <div className="h-12 animate-pulse rounded-sm bg-slate-100" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="aspect-square animate-pulse rounded-sm bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
