import { getCourseCurriculum } from "@/features/create-course/api/curriculum.api";
import PublishCoursePage from "@/features/create-course/components/publish/publish-course-page";

interface PageProps {
  searchParams: Promise<{
    courseId?: string;
  }>;
}

export default async function PublishCoursePublishRoute({
  searchParams,
}: PageProps) {
  const { courseId: courseIdParam } = await searchParams;
  const parsedCourseId = Number(courseIdParam);
  const initialCourseId =
    courseIdParam && Number.isSafeInteger(parsedCourseId) && parsedCourseId > 0
      ? parsedCourseId
      : null;

  let initialCurriculum = null;

  if (initialCourseId) {
    try {
      initialCurriculum = await getCourseCurriculum(initialCourseId);
    } catch {
      initialCurriculum = null;
    }
  }

  return (
    <PublishCoursePage
      initialCourseId={initialCourseId}
      initialCurriculum={initialCurriculum}
    />
  );
}
