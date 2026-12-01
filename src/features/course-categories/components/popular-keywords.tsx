'use client'
import { useTranslations } from "next-intl";
import type { PopularKeyword } from "../types/course-category.types";
import { useState } from "react";

interface PopularKeywordsProps {
  keywords: PopularKeyword[];
}

export default function PopularKeywords({ keywords }: PopularKeywordsProps) {
  const t = useTranslations("courseCategories");
  const [activeKeyword, setActiveKeyword] = useState<string | null>(null);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">
        {t("popularKeywords.title")}
      </h2>

      <div className="flex flex-wrap gap-2.5">
        {keywords.map((keyword) => {
          const isActive = keyword.keyword === activeKeyword;

          return (
            <button
              key={keyword.keyword}
              type="button"
              aria-pressed={isActive}
              aria-label={`${keyword.keyword}: ${t("courseCount", {
                count: keyword.courses_count,
              })}`}
              onClick={() =>
                setActiveKeyword((previous) =>
                  previous === keyword.keyword ? null : keyword.keyword,
                )
              }
              className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6636] ${
                isActive
                  ? "border-[#FF6636] bg-[#FF6636] text-white"
                  : "border-gray-200 bg-white text-gray-700 hover:border-orange-200 hover:bg-orange-50 hover:text-[#FF6636]"
              }`}
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-black/5 text-xs">
                #
              </span>
              <span className="max-w-48 truncate">{keyword.keyword}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  isActive ? "bg-white/20" : "bg-gray-100 text-gray-500"
                }`}
              >
                {keyword.courses_count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
