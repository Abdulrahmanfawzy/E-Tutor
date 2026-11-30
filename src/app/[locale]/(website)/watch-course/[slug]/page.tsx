import { Suspense } from "react";
import { WatchCoursePageContent } from "@/features/watch-course/components/watch-course-page-content";

interface CoursePlayerSlugPageProps {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{
    lecture_id?: string | string[];
    lectureId?: string | string[];
  }>;
}

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function CoursePlayerSlugPage({
  params,
  searchParams,
}: CoursePlayerSlugPageProps) {
  return (
    <Suspense
      fallback={
        <main className="app-container px-4 py-16 text-center text-sm text-slate-500">
          Loading course...
        </main>
      }
    >
      <CoursePlayerSlugContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CoursePlayerSlugContent({
  params,
  searchParams,
}: CoursePlayerSlugPageProps) {
  const [{ locale, slug }, query] = await Promise.all([params, searchParams]);

  return (
    <WatchCoursePageContent
      courseSlug={slug}
      lectureId={firstValue(query.lecture_id ?? query.lectureId)}
      locale={locale}
    />
  );
}
