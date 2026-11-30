"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useWishlist } from "../hooks/use-wishlist";
import { WishlistCoursesTable } from "./wishlist-courses-table";

export function StudentWishlistPage() {
  const t = useTranslations("wishlist");
  const [page, setPage] = useState(1);
  const { data, isPending, isError, isFetching, refetch } = useWishlist(page);

  return (
    <section aria-busy={isFetching} className="mx-auto max-w-5xl pb-14">
      <h2 className="mb-4 text-base font-semibold text-gray-900">
        {t("title")} {data && <span className="font-normal">({data.total})</span>}
      </h2>

      {isError && (
        <div role="alert" className="mb-4 space-y-3 text-center text-sm text-red-600">
          <p>{t("loadError")}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            {t("retry")}
          </Button>
        </div>
      )}

      {isPending && <p role="status" className="py-12 text-center text-sm text-gray-500">{t("loading")}</p>}
      {data && <WishlistCoursesTable courses={data.courses} />}
      {data && data.lastPage > 1 && (
        <nav aria-label={t("pagination")} className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching || data.page <= 1}
            onClick={() => setPage(data.page - 1)}
          >
            {t("previous")}
          </Button>
          <span className="text-sm text-gray-600">
            {t("page", { page: data.page, total: data.lastPage })}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching || data.page >= data.lastPage}
            onClick={() => setPage(data.page + 1)}
          >
            {t("next")}
          </Button>
        </nav>
      )}
    </section>
  );
}
