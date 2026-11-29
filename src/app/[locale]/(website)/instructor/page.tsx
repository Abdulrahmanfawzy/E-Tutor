import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import {
  InstructorBenefits,
  InstructorHero,
  InstructorRules,
  InstructorStats,
  InstructorSteps,
  PageHeader,
  InfoSection,
} from "@/features/become-instructor/components/index";

import { InstructorApplicationProvider } from "@/features/become-instructor/components/instructor-application-dialog";

import rule1 from "@/assets/instructor/Union.png";
import rule2 from "@/assets/instructor/Union (2).png";

export const metadata: Metadata = {
  title: "Become an Instructor | Eduguard",
  description:
    "Share your knowledge, inspire learners, and become an instructor with Eduguard.",
};

export default async function InstructorPage() {
  const [headerT, infoT] = await Promise.all([
    getTranslations("instructor.pageHeader"),
    getTranslations("instructor.info"),
  ]);

  return (
    <InstructorApplicationProvider>
      <main>
        <PageHeader title={headerT("title")} currentPage={headerT("current")} />

        <InstructorHero />

        <InstructorStats />

        <InstructorBenefits />

        <InstructorSteps />

        <InfoSection
          title={infoT("title")}
          description={infoT("description")}
          bullets={[infoT("bullet1"), infoT("bullet2")]}
          image={{
            src: rule1,
            alt: infoT("imageAlt"),
          }}
        />

        <InfoSection
          reverse
          title={infoT("title")}
          description={infoT("description")}
          bullets={[infoT("bullet1"), infoT("bullet2")]}
          image={{
            src: rule2,
            alt: infoT("imageAlt"),
          }}
          className="bg-orange-50"
        />

        <InstructorRules />

        <InfoSection
          title={infoT("title")}
          description={infoT("description")}
          descriptionClassName="text-white"
          image={{
            src: rule1,
            alt: infoT("imageAlt"),
          }}
          size="sm"
          className="bg-gray-900"
          button={{
            label: infoT("getStarted"),
            action: "openInstructorApplication",
            props: {
              variant: "primary",
            },
          }}
        />
      </main>
    </InstructorApplicationProvider>
  );
}
