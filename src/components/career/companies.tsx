import { useTranslations } from "next-intl";
import type { Partner } from "@/app/[locale]/(website)/career/types";

export default function Companies({ partners }: { partners?: Partner[] | null }) {
  const t = useTranslations("career.partners");
  const sorted = [...(partners ?? [])].sort((a, b) => a.sort - b.sort);
  if (sorted.length === 0) return null;

  return (
    <section className="bg-[linear-gradient(to_bottom,#ffffff_50%,var(--gray-50)_50%)]">
      <div className="container">
        <div className="grid items-center gap-8 bg-white p-8 shadow-sm md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:p-12">
          <div>
            <h2 className="text-heading-7 text-gray-900">{t("title")}</h2>
            <p className="mt-3 text-sm text-gray-600">{t("body")}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {sorted.map((p) => (
              <div key={p.id} className="flex h-24 items-center justify-center bg-white p-4 shadow-md">
                <img src={p.logo_url} alt={p.name} className="h-12 w-32 object-contain" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}