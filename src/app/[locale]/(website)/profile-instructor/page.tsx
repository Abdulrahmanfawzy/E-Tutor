import { getServerSession } from "next-auth";
import { Suspense } from "react";
import { authOptions } from "@/lib/auth";
import { AboutCard } from "@/features/instructor-profile/components/about-card";
import { CourseList } from "@/features/instructor-profile/components/course-list";
import { InstructorHeader } from "@/features/instructor-profile/components/instructor-header";
import { ProfileTabs } from "@/features/instructor-profile/components/profile-tabs";
import { ReviewsSection } from "@/features/instructor-profile/components/review-section";
import { ratingFilterOptions } from "@/features/instructor-profile/constants/reviews";
import {
  instructorSocialLinks,
  requestInstructorCourses,
  requestInstructorProfile,
  requestInstructorReviews,
} from "@/api/instructor-profile";
import type { Instructor } from "@/features/instructor-profile/types/instructor-types";

export default function InstructorPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="h-24 bg-orange-50" aria-hidden />

      <div className="mx-auto -mt-14 max-w-7xl space-y-6 px-4 pb-16">
        <Suspense fallback={<InstructorProfileLoading />}>
          <InstructorProfileContent />
        </Suspense>
      </div>
    </main>
  );
}

async function InstructorProfileContent() {
  const session = await getServerSession(authOptions);
  const username = session?.user.username;

  if (!username) {
    return (
      <p className="py-16 text-center text-sm text-slate-500">
        Sign in to view this instructor profile.
      </p>
    );
  }

  const [profile, coursesPage, reviewsPage] = await Promise.all([
    requestInstructorProfile(username),
    requestInstructorCourses(username, { sort: "popular", page: 1, perPage: 12 }),
    requestInstructorReviews(username, 1),
  ]);

  const instructor: Instructor = {
    name: profile.name || `${profile.first_name} ${profile.last_name}`.trim(),
    headline: profile.headline,
    badge: profile.badges[0] ?? null,
    avatarUrl: profile.avatar_url ?? "",
    rating: profile.stats.rating,
    reviewsCount: profile.stats.reviews_count ?? reviewsPage.total,
    studentsCount: profile.stats.students_count,
    coursesCount: profile.stats.courses_count ?? coursesPage.total,
    website: profile.website,
    bio: profile.bio
      ? profile.bio.split(/\r?\n\s*\r?\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
      : [],
    socials: instructorSocialLinks(profile.socials),
    courses: coursesPage.items,
  };

  return (
    <>
      <InstructorHeader instructor={instructor} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <aside>
          <AboutCard paragraphs={instructor.bio} />
        </aside>
        <ProfileTabs
          courses={
            <CourseList
              instructorName={instructor.name}
              courses={coursesPage.items}
              totalCount={coursesPage.total}
            />
          }
          reviews={
            <ReviewsSection
              reviews={reviewsPage.items}
              filterOptions={ratingFilterOptions}
            />
          }
        />
      </div>
    </>
  );
}

function InstructorProfileLoading() {
  return (
    <div className="space-y-6" aria-label="Loading instructor profile">
      <div className="h-40 animate-pulse rounded-sm bg-slate-100" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="h-64 animate-pulse rounded-sm bg-slate-100" />
        <div className="h-96 animate-pulse rounded-sm bg-slate-100" />
      </div>
    </div>
  );
}
