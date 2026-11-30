"use client";

import { useTranslations } from "next-intl";

import type { Course } from "../types/home.types";
import { CoursesGridSection } from "./courses-grid-section";

interface BestSellingSectionProps {
  courses: Course[];
}

export function BestSellingSection({
  courses,
}: BestSellingSectionProps) {
  const t = useTranslations("home.bestSelling");

  return (
    <CoursesGridSection
      title={t("title")}
      courses={courses}
    />
  );
}