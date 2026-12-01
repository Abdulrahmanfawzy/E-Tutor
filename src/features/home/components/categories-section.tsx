"use client";

import { useTranslations } from "next-intl";
import { ArrowRight, Code, Briefcase, CreditCard, Palette } from "lucide-react";

import { Link } from "@/i18n/navigation";
import type { Category } from "../types/home.types";
import { SectionTitle } from "./section-title";

interface CategoriesSectionProps {
  categories: Category[];
}

const categoryStyles: Record<
  number,
  {
    background: string;
    border: string;
    iconBackground?: string;
    iconColor: string;
  }
> = {
  1: {
    background: "bg-violet-50",
    border: "border-violet-100",
    iconBackground: "bg-violet-100",
    iconColor: "text-violet-500",
  },
  2: {
    background: "bg-green-50",
    border: "border-green-100",
    iconBackground: "bg-green-100",
    iconColor: "text-green-500",
  },
  3: {
    background: "bg-orange-50",
    border: "border-orange-100",
    iconBackground: "bg-orange-100",
    iconColor: "text-orange-500",
  },
  4: {
    background: "bg-rose-50",
    border: "border-rose-100",
    iconBackground: "bg-rose-100",
    iconColor: "text-rose-500",
  },
};

const defaultStyle = {
  background: "bg-gray-50",
  border: "border-gray-100",
  iconBackground: "bg-gray-100",
  iconColor: "text-gray-500",
};

const categoryIcons: Record<string, React.ReactNode> = {
  cpu: <Code className="h-7 w-7" />,
  handshake: <Briefcase className="h-7 w-7" />,
  "credit-card": <CreditCard className="h-7 w-7" />,
  palette: <Palette className="h-7 w-7" />,
};

export function CategoriesSection({
  categories,
}: CategoriesSectionProps) {
  const t = useTranslations("home.categories");

  return (
    <section className="bg-white py-14">
      <div className="mx-auto w-full max-w-6xl px-6">
        <SectionTitle title={t("title")} />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => {
            const style = categoryStyles[category.id] ?? defaultStyle;

            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className={`flex min-h-22.5 items-center gap-4 rounded-sm border p-4 text-left transition hover:-translate-y-1 hover:shadow-md ${style.background} ${style.border}`}
              >
                <span
                  className={`flex h-15 w-15 shrink-0 items-center justify-center rounded-sm ${
                    style.iconBackground ?? "bg-white"
                  } ${style.iconColor}`}
                >
                  {categoryIcons[category.icon] ?? (
                    <Code className="h-7 w-7" />
                  )}
                </span>

                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-[#1D2026]">
                    {category.name}
                  </span>

                  <span className="mt-2 block text-sm text-[#6E7485]">
                    {category.coursesCount}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <p className="mt-7 text-center text-xs text-gray-500">
          {t("more")}
          <button
            type="button"
            className="ms-2 font-semibold text-[#FF6636]"
          >
            {t("browseAll")}{" "}
            <ArrowRight className="ms-1 inline h-3 w-3" />
          </button>
        </p>
      </div>
    </section>
  );
}