import { useLocale, useTranslations } from "next-intl";
import { InstructorCard } from "./instructor-card";
import { CourseInstructor } from "@/features/single-course/types/instructor";
import { InstructorSkeleton } from "./instructor-skeleton";


interface InstructorTabProps {
  instructors: CourseInstructor[];
}

export function InstructorTabContent({ instructors }: InstructorTabProps) {
  const locale = useLocale();
  const t = useTranslations("courseDetails.instructor");


  const isRTL = locale === "ar";
  // Loading state
  if (instructors === undefined) {
    return <InstructorSkeleton />;
  }

  return (
    <section className="space-y-4" dir={isRTL ? "rtl" : "ltr"}>
      <h2 className="text-lg font-semibold text-slate-900">
        {t("title", {
          count: instructors.length.toString().padStart(2, "0"),
        })}
      </h2>

      {instructors.length > 0 ? (
        <div className="space-y-4">
          {instructors.map((instructor) => (
            <InstructorCard
              key={instructor.id}
              instructor={instructor}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          {t("noInstructor")}
        </p>
      )}
    </section>
  );
}