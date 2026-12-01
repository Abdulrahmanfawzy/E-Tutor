
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Code2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PopularTool } from "../types/course-category.types";

interface PopularToolsProps {
  tools: PopularTool[];
}

export default function PopularTools({ tools }: PopularToolsProps) {
  const t = useTranslations("courseCategories");
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  const visibleTools = Array.from(
    { length: Math.min(6, tools.length) },
    (_, index) => tools[(activeIndex + index) % tools.length],
  );

  const handleNext = () => {
    setActiveIndex((previous) => (previous + 1) % tools.length);
  };

  const handlePrevious = () => {
    setActiveIndex((previous) => (previous - 1 + tools.length) % tools.length);
  };

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {t("popularTools.title")}
        </h2>

        {tools.length > 6 && (
          <div className="flex items-center gap-1 rounded-full border border-gray-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={handlePrevious}
              aria-label={t("previousTools")}
              className="flex size-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-orange-50 hover:text-[#FF6636] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6636]"
            >
              <ChevronLeft aria-hidden="true" className="size-4 rtl:rotate-180" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label={t("nextTools")}
              className="flex size-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-orange-50 hover:text-[#FF6636] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6636]"
            >
              <ChevronRight aria-hidden="true" className="size-4 rtl:rotate-180" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {visibleTools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            aria-pressed={activeTool === tool.name}
            onClick={() =>
              setActiveTool((previous) =>
                previous === tool.name ? null : tool.name,
              )
            }
            className={`group flex min-h-20 min-w-0 items-center gap-3 rounded-xl border p-3 text-start transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6636] ${
              activeTool === tool.name
                ? "border-orange-300 bg-orange-50 shadow-sm"
                : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-sm"
              }`}
          >
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                activeTool === tool.name
                  ? "bg-white text-[#FF6636]"
                  : "bg-orange-50 text-[#FF6636] group-hover:bg-orange-100"
              }`}
            >
              <Code2 aria-hidden="true" className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-gray-900">
                {tool.name}
              </span>
              <span className="mt-1 block text-xs text-gray-500">
                {t("courseCount", { count: tool.courses_count })}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
