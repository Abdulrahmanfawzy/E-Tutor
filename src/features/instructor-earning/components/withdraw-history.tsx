
"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";

import DashboardCard from "@/features/instructor-dashboard/components/dashboard-card";
import WithdrawStatusBadge from "./withdraw-status-badge";
import WithdrawRowMenu from "./withdraw-row-menu";

import { getWithdrawals } from "../api/get-withdrawals";
import type { WithdrawalStatus } from "../types/earning.types";

export default function WithdrawHistory() {
  const t = useTranslations("instructorEarning.history");
  const locale = useLocale();

  const [status, setStatus] = useState<WithdrawalStatus | "all">("all");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["instructor-withdrawals", status],
    queryFn: () =>
      getWithdrawals({
        status: status === "all" ? undefined : status,
        per_page: 10,
      }),
  });

  const records = data?.data.data ?? [];

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));

  const getMethodName = (withdrawal: (typeof records)[number]) => {
    const method = withdrawal.method;

    if (method.type === "paypal") {
      return method.paypal_email ?? "PayPal";
    }

    return `${method.brand ?? "Card"} •••• ${method.last4 ?? ""}`;
  };

  return (
    <DashboardCard title={t("title")} action={null}>
      <div className="mb-4 flex justify-end">
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as WithdrawalStatus | "all")
          }
          className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="canceled">Canceled</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {isLoading ? (
        <p className="py-6 text-center text-sm text-gray-500">
          Loading withdrawals...
        </p>
      ) : isError ? (
        <p className="py-6 text-center text-sm text-red-500">
          {error.message}
        </p>
      ) : records.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">
          No withdrawals found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-label-sm">
            <thead className="bg-gray-50 text-gray-500 uppercase">
              <tr>
                <th className="p-3 text-start">{t("date")}</th>
                <th className="p-3 text-start">{t("method")}</th>
                <th className="p-3 text-start">{t("amount")}</th>
                <th className="p-3 text-start">{t("status")}</th>
                <th className="p-3" />
              </tr>
            </thead>

            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b border-gray-100">
                  <td className="p-3">
                    {formatDate(record.requested_at)}
                  </td>

                  <td className="p-3">
                    {getMethodName(record)}
                  </td>

                  <td className="p-3">
                    {formatCurrency(record.amount)}
                  </td>

                  <td className="p-3">
                    <WithdrawStatusBadge status={record.status} />
                  </td>

                  <td className="p-3 text-end">
                  {record.can_cancel && (
  <WithdrawRowMenu withdrawalId={record.id} />
)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardCard>
  );
}
