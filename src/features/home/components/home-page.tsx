"use client";

import { useHome } from "../hooks/use-home-data";

import {
  mapHomeCategory,
  mapHomeCourse,
  mapHomeInstructor,
} from "../untils/home.mapper";

import { HeroSection } from "./hero-section";
import { CategoriesSection } from "./categories-section";
import { BestSellingSection } from "./best-selling-section";
import { FeaturedCoursesSection } from "./featured-courses-section";
import { RecentlyAddedSection } from "./recently-added-section";
import { InstructorPromoSection } from "./instructor-promo-section";
import { InstructorsSection } from "./instructors-section";
import { TrustedCompaniesSection } from "./trusted-companies-section";
import { StatsSection } from "./stats-section";

export default function HomePage() {
  const { data, isLoading, isError, refetch } = useHome();

  if (isLoading) {
    return (
      <main className="flex min-h-[400px] items-center justify-center">
        <p>Loading...</p>
      </main>
    );
  }

  if (isError || !data?.success) {
    return (
      <main className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <p>Something went wrong while loading the homepage.</p>

        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-md bg-primary px-5 py-2 text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  const {
    top_categories,
    best_selling,
    featured,
    recently_added,
    top_instructors,
  } = data.data;

  const categories = top_categories.map(mapHomeCategory);
  const bestSellingCourses = best_selling.map(mapHomeCourse);
  const featuredCourses = featured.map(mapHomeCourse);
  const recentlyAddedCourses = recently_added.map(mapHomeCourse);
  const instructors = top_instructors.map(mapHomeInstructor);

  return (
    <main className="w-full flex-1 bg-white">
      <HeroSection />

      <CategoriesSection categories={categories} />

      <BestSellingSection courses={bestSellingCourses} />

      <FeaturedCoursesSection courses={featuredCourses} />

      <RecentlyAddedSection courses={recentlyAddedCourses} />

      <InstructorPromoSection />

      <InstructorsSection instructors={instructors} />

      <TrustedCompaniesSection />

      <StatsSection />
    </main>
  );
}