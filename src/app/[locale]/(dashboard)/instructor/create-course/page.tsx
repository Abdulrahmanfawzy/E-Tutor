import ServerDataFetcher from "@/components/common/server-data-fetcher";

import CreateCoursePage from "@/features/create-course/components/create-course-page";

import { getCourseCategories } from "@/features/create-course/api/course.api";

export default function Page() {
  return (
    <ServerDataFetcher
      fetcherFn={getCourseCategories}
      errorFallback={(error) => (
        <main className="min-h-screen bg-white p-8">
          <div
            role="alert"
            className="mx-auto max-w-3xl border border-red-100 bg-red-50 p-5 text-sm text-red-600"
          >
            <p className="font-semibold">Unable to load course categories.</p>

            <p className="mt-2">
              {error instanceof Error
                ? error.message
                : "An unexpected error occurred."}
            </p>
          </div>
        </main>
      )}
    >
      {(categories) => <CreateCoursePage categories={categories} />}
    </ServerDataFetcher>
  );
}
