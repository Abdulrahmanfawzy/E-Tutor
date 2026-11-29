import BasicInformationForm from "./basic-information-form";

import type { CourseCategory } from "../types/course-api.types";

interface CreateCoursePageProps {
  categories: CourseCategory[];
}

export default function CreateCoursePage({
  categories,
}: CreateCoursePageProps) {
  return (
    <div className="min-h-screen bg-white">
      <BasicInformationForm categories={categories} />
    </div>
  );
}
