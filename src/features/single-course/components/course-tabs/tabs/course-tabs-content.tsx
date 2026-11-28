import { useTranslations } from "next-intl";
import { Curriculum } from "../../../types/curriculum";
import { CurriculumTabContent } from "./curriculum/cirriculum-tab-content";
import { InstructorTabContent } from "./instructor/instructor-tab-content";

import { OverviewTabContent } from "./overview/overview-tab-content";
import { ReviewsTabContent } from "./review/review-tab-content";
import { Tabs } from "@/components/common/tabs";
import { CoursePreviewContent } from "@/features/single-course/types/course-preview-content";
import { CourseInstructor } from "@/features/single-course/types/instructor";

interface CourseTabsContentProps {
  slug: string;
  curriculum: Curriculum;
  onPreviewClick: (videoUrl: string) => void;
  previewContent: CoursePreviewContent;
  instructors: CourseInstructor[];

}

export function CourseTabsContent({
  slug, curriculum, onPreviewClick, previewContent, instructors
}: CourseTabsContentProps) {
  const t = useTranslations("courseDetails.tabs");
  const tabs = [
    {
      id: "overview",
      label: t("overview"),
      content: (
        <OverviewTabContent content={previewContent} />
      ),
    },

    {
      id: "curriculum",
      label: t("curriculum"),
      content: (
        <CurriculumTabContent curriculum={curriculum} onPreviewClick={onPreviewClick} />
      ),
    },

    {
      id: "instructor",
      label: t("instructor"),
      content: (
        <InstructorTabContent instructors={instructors} />
      ),
    },

    {
      id: "reviews",
      label: t("reviews"),
      content: (
        <ReviewsTabContent slug={slug} />
      ),
    },
  ];

  return (
    <Tabs tabs={tabs} defaultTab="overview" />
  );
}