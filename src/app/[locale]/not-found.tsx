import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-bold tracking-tight text-primary">404</p>

      <h1 className="mt-6 text-2xl font-semibold">{t("title")}</h1>

      <p className="mt-3 max-w-md text-muted-foreground">{t("description")}</p>

      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {t("homeButton")}
      </Link>
    </main>
  );
}
