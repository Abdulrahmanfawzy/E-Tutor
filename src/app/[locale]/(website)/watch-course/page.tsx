import { Suspense } from "react";
import { WatchCoursePageContent } from "@/features/watch-course/components/watch-course-page-content";

type SearchParams = Promise<{
  course_slug?: string | string[];
  slug?: string | string[];
  courseSlug?: string | string[];
  lecture_id?: string | string[];
  lectureId?: string | string[];
}>;

interface CoursePlayerPageProps {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function CoursePlayerPage({
  params,
  searchParams,
}: CoursePlayerPageProps) {
  return (
    <Suspense
      fallback={
        <main className="app-container px-4 py-16 text-center text-sm text-slate-500">
          Loading course...
        </main>
      }
    >
      <CoursePlayerRouteContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CoursePlayerRouteContent({
  params,
  searchParams,
}: CoursePlayerPageProps) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const courseSlug = firstValue(query.course_slug ?? query.courseSlug ?? query.slug);
  const lectureId = firstValue(query.lecture_id ?? query.lectureId);

  return (
    <WatchCoursePageContent
      courseSlug={courseSlug}
      lectureId={lectureId}
      locale={locale}
    />
  );
}
