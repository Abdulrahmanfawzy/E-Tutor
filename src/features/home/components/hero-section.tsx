
import Image from "next/image";
import { useTranslations } from "next-intl";

import heroStudentsImage from "@/assets/images/home/hero-students.png";

export function HeroSection() {
  const t = useTranslations("home.hero");

  return (
    <section className="bg-[#F8F9FA]">
      <div className="mx-auto grid max-w-6xl items-center md:min-h-92.5 md:grid-cols-2">
        <div className="px-6 py-14 md:py-16">
          <h1 className="max-w-lg text-4xl font-bold leading-tight text-[#20242C] md:text-5xl">
            {t("titleLine1")}
            <br />
            {t("titleLine2")}
          </h1>

          <p className="mt-5 max-w-md text-sm leading-6 text-gray-500">
            {t("description")}
          </p>

          <button className="mt-7 rounded-sm bg-[#FF6636] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#e95327]">
            {t("createAccount")}
          </button>
        </div>

<div className="relative h-70 overflow-hidden md:h-full w-full md:w-[49.5vw] [clip-path:polygon(7%_0,100%_0,100%_100%,0_100%)]">
      <Image
            src={heroStudentsImage}
            alt={t("imageAlt")}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover object-[38%_50%]"
          />
        </div>
      </div>
    </section>
  );
}
