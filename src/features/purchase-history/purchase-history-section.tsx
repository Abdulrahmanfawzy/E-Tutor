"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { hasPermission, resolveAppRole } from "@/lib/permissions/roles";
import { getPurchaseHistory } from "./api";
import PurchaseItem from "./purchase-item";

export default function PurchaseHistorySection() {
  const t = useTranslations("purchaseHistory");
  const { data: session, status } = useSession();
  const role = resolveAppRole(session?.user);
  const userId = session?.user.id;
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>();
  const canViewHistory = status === "authenticated" && hasPermission(role, "viewPurchaseHistory");
  const history = useQuery({
    queryKey: ["purchase-history", userId, page],
    queryFn: () => getPurchaseHistory(page),
    enabled: canViewHistory,
  });
  const orders = canViewHistory ? history.data?.orders : undefined;
  const selectedId = openId === undefined ? orders?.[0]?.id : openId;

  function changePage(nextPage: number) {
    setOpenId(undefined);
    setPage(nextPage);
  }

  return (
    <section className="py-6" aria-busy={status === "loading" || history.isLoading}>
      <h2 className="mb-4 text-lg font-medium text-gray-900">{t("title")}</h2>

      {status === "loading" || history.isLoading ? (
        <p role="status" className="py-8 text-center text-sm text-gray-500">{t("loading")}</p>
      ) : status === "unauthenticated" ? (
        <p className="py-8 text-center text-sm">
          <Link href="/login" className="text-orange-700 underline">{t("signIn")}</Link>
        </p>
      ) : !canViewHistory ? (
        <p className="py-8 text-center text-sm text-gray-600">{t("unavailable")}</p>
      ) : history.isError ? (
        <div role="alert" className="space-y-3 py-8 text-center text-sm text-red-700">
          <p>{t("loadError")}</p>
          <Button type="button" size="sm" variant="outline" onClick={() => void history.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : orders?.length ? (
        <div className="border-t border-gray-100">
          {orders.map((order) => (
            <PurchaseItem
              key={order.id}
              purchase={order}
              userId={userId}
              open={selectedId === order.id}
              onToggle={() => setOpenId(selectedId === order.id ? null : order.id)}
            />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-gray-600">{t("empty")}</p>
      )}

      {canViewHistory && history.data && history.data.lastPage > 1 && (
        <nav aria-label={t("pagination")} className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => changePage(page - 1)}
          >
            {t("previous")}
          </Button>
          <span className="text-sm text-gray-600">
            {t("page", { current: history.data.currentPage, total: history.data.lastPage })}
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={page >= history.data.lastPage}
            onClick={() => changePage(page + 1)}
          >
            {t("next")}
          </Button>
        </nav>
      )}
    </section>
  );
}
