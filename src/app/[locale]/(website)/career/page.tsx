import { getCareers } from "./api";
import type { Section } from "./types";
import CareerHero from "@/components/career/carear-hero";
import WhyJoinUs from "@/components/career/join-us";
import PerksBenefits from "@/components/career/perks-card";
import Gallery from "@/components/career/gallery";
import Companies from "@/components/career/companies";
import OpenPositions from "@/components/career/open-positions";
import { StatsSection } from "@/features/home/components/stats-section";
import { getTranslations } from "next-intl/server";

function findSection<T extends Section["type"]>(sections: Section[], type: T) {
  return sections.find((s) => s.type === type) as Extract<Section, { type: T }> | undefined;
}

export default async function CareerPage() {
  const { page, positions, partners } = await getCareers();
  const t = await getTranslations("career");

  const hero = findSection(page.content, "hero");
  const gallery = findSection(page.content, "gallery");

  return (
    <main className="bg-gray-50">
      <div className="py-6 text-center">
        <h1 className="text-lg font-semibold text-gray-900">{t("title")}</h1>
        <p className="text-label-sm text-gray-600">
          {t("breadcrumb.home")} /{" "}
          <span className="text-gray-900">{t("breadcrumb.career")}</span>
        </p>
      </div>

      <CareerHero data={hero} />
      <WhyJoinUs />
      <PerksBenefits />
      <Gallery data={gallery} />
      <Companies partners={partners} />
      <OpenPositions positions={positions} />
      <StatsSection />
    </main>
  );
}