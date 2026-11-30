
"use client";

import { useAbout } from "../hooks/use-about";

import { AboutHero } from "./about-hero";
import { TrustedCompaniesSection } from "./trusted-companies-section";
import { StatsSection } from "./stats-section";
import { MissionSection } from "./mission-section";
import { GallerySection } from "./gallery-section";
import { TestimonialsSection } from "./testimonials-section";

import type {
  AboutStat,
  StatIcon,
} from "../types/about.types";

const getStatIcon = (key: string): StatIcon => {
  const normalizedKey = key.toLowerCase();

  if (normalizedKey.includes("user") || normalizedKey.includes("student")) {
    return "users";
  }

  if (normalizedKey.includes("course") || normalizedKey.includes("book")) {
    return "book";
  }

  if (normalizedKey.includes("globe") || normalizedKey.includes("country")) {
    return "globe";
  }

  if (normalizedKey.includes("badge") || normalizedKey.includes("certificate")) {
    return "badge";
  }

  return "layers";
};

export default function AboutPage() {
  const { data, isLoading, isError, refetch } = useAbout();

  if (isLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-orange-400" />
      </main>
    );
  }

  if (isError || !data) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-white px-5">
        <p className="text-gray-600">
          Something went wrong while loading the page.
        </p>

        <button
          onClick={() => refetch()}
          className="bg-orange-400 px-5 py-2.5 text-sm text-white transition-colors hover:bg-orange-500"
        >
          Try Again
        </button>
      </main>
    );
  }

  const { page, stats, partners, testimonials } = data.data;

  const heroContent = page.content.find(
    (item) => item.type === "hero",
  );

  const partnersContent = page.content.find(
    (item) => item.type === "partners",
  );

  const missionContent = page.content.find(
    (item) => item.type === "mission",
  );

  const galleryContent = page.content.find(
    (item) => item.type === "gallery",
  );

  const heroData = {
    foundedYear: heroContent?.eyebrow ?? "",
    title: heroContent?.title ?? page.title,
    description: heroContent?.body ?? "",
    image: heroContent?.image ?? "",
  };

  const companies = partners.map((partner) => ({
    id: partner.id,
    name: partner.name,
    logo: partner.logo_url,
  }));

  const formattedStats: AboutStat[] = stats.map((stat, index) => ({
    id: index + 1,
    icon: getStatIcon(stat.key),
    value: stat.value,
    label: stat.label,
  }));

  const missionData = {
    eyebrow: missionContent?.eyebrow ?? "",
    title: missionContent?.title ?? "",
    description: missionContent?.body ?? "",
    image: missionContent?.image ?? "",
  };

  const galleryData = {
    eyebrow: galleryContent?.eyebrow ?? "",
    title: galleryContent?.title ?? "",
    description: galleryContent?.body ?? "",
    images: galleryContent?.images ?? [],
    buttonText: galleryContent?.cta?.label ?? "",
  };

  const formattedTestimonials = testimonials.map((testimonial) => ({
    id: testimonial.id,
    content: testimonial.quote,
    author: testimonial.name,
    role: testimonial.title,
    company: "",
  }));

  return (
    <main className="w-full flex-1 bg-white">
      <AboutHero data={heroData} />

      <TrustedCompaniesSection
        companies={companies}
        title={partnersContent?.title ?? ""}
        description={partnersContent?.body ?? ""}
      />

      <StatsSection stats={formattedStats} />

      <MissionSection data={missionData} />

      <GallerySection data={galleryData} />

      <TestimonialsSection testimonials={formattedTestimonials} />
    </main>
  );
}
