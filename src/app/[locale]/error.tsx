"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations("Error");

  useEffect(() => {
    // Log the error to your error reporting service.
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>

      <p className="mt-3 max-w-md text-muted-foreground">{t("description")}</p>

      {error.digest && (
        <p className="mt-4 text-xs text-muted-foreground">
          {t("errorId")}: {error.digest}
        </p>
      )}

      <Button onClick={reset} className="mt-8">
        {t("retryButton")}
      </Button>
    </main>
  );
}
