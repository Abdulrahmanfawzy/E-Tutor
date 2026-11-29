import ServerDataFetcher from "@/components/common/server-data-fetcher";

import CurriculumPage from "@/features/create-course/components/curriculum/curriculum-page";

import { getCourseCurriculum } from "@/features/create-course/api/curriculum.api";

interface PageProps {
  searchParams: Promise<{
    courseId?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { courseId: courseIdParam } = await searchParams;

  const courseId = Number(courseIdParam);

  if (!courseIdParam || !Number.isSafeInteger(courseId) || courseId <= 0) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <div
          role="alert"
          className="mx-auto max-w-3xl border border-red-100 bg-red-50 p-5 text-sm text-red-600"
        >
          Course ID is missing or invalid. Return to Basic Information and
          create the draft course first.
        </div>
      </main>
    );
  }

  return (
    <ServerDataFetcher
      fetcherFn={() => getCourseCurriculum(courseId)}
      errorFallback={(error) => (
        <main className="min-h-screen bg-gray-50 p-8">
          <div
            role="alert"
            className="mx-auto max-w-3xl border border-red-100 bg-red-50 p-5 text-sm text-red-600"
          >
            <h2 className="font-semibold">
              Unable to retrieve course curriculum.
            </h2>

            <p className="mt-2">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred."}
            </p>
          </div>
        </main>
      )}
    >
      {(curriculum) => (
        <CurriculumPage courseId={courseId} initialCurriculum={curriculum} />
      )}
    </ServerDataFetcher>
  );
}
