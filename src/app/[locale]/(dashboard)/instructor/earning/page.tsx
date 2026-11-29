
"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale } from "next-intl";

import EarningStats from "@/features/instructor-earning/components/earning-stats";
import EarningStatisticChart from "@/features/instructor-earning/components/earning-statistic-chart";
import PaymentCardsCarousel from "@/features/instructor-earning/components/payment-cards-carousel";
import WithdrawMoney from "@/features/instructor-earning/components/withdraw-money";
import WithdrawHistory from "@/features/instructor-earning/components/withdraw-history";

import LoadingSkeleton from "@/components/common/loading-skeleton";

import { getEarningsSummary } from "@/features/instructor-earning/api/get-earnings-summary";
import { getPayoutMethods } from "@/features/instructor-earning/api/get-payout-methods";

import {
  EARNING_STATS_CONFIG,
} from "@/features/instructor-earning/data/mock-earning";

import type {
  BankCardData,
  PaymentMethod,
} from "@/features/instructor-earning/types/earning.types";

export default function Page() {
  const locale = useLocale();

  const {
    data: summaryResponse,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: ["instructor-earnings-summary"],
    queryFn: getEarningsSummary,
  });

  const {
    data: payoutResponse,
    isLoading: isPayoutLoading,
    isError: isPayoutError,
    refetch: refetchPayoutMethods,
  } = useQuery({
    queryKey: ["instructor-payout-methods"],
    queryFn: getPayoutMethods,
  });

  if (isSummaryLoading || isPayoutLoading) {
    return <LoadingSkeleton />;
  }

  if (isSummaryError || !summaryResponse?.success) {
    return (
      <div>
        <p>Failed to load earnings.</p>
        <button type="button" onClick={() => refetchSummary()}>
          Retry
        </button>
      </div>
    );
  }

  const summary = summaryResponse.data;
  const payoutMethods = payoutResponse?.success
  ? payoutResponse.data
  : [];

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: summary.currency,
    }).format(value);

  const stats = EARNING_STATS_CONFIG.map((item) => ({
    labelKey: item.labelKey,
    value: formatCurrency(summary[item.key]),
    icon: item.icon,
    iconClassName: item.iconClassName,
  }));

  const bankCards: BankCardData[] = payoutMethods
    .filter((method) => method.type.toLowerCase() !== "paypal")
    .map((method) => ({
      id: method.id,
      number:
        method.masked_number ??
        (method.last4 ? `•••• ${method.last4}` : "—"),
      expires:
        method.exp_month && method.exp_year
          ? `${String(method.exp_month).padStart(2, "0")}/${String(method.exp_year).slice(-2)}`
          : "—",
      name: method.holder_name ?? "—",
    }));

  const paymentMethods: PaymentMethod[] = payoutMethods.map((method) => ({
    id: method.id,
    type:
      method.type.toLowerCase() === "paypal"
        ? "paypal"
        : method.brand?.toLowerCase() ?? method.type.toLowerCase(),
    number: method.masked_number ?? (method.last4 ? `•••• ${method.last4}` : undefined),
    expires:
      method.exp_month && method.exp_year
        ? `${String(method.exp_month).padStart(2, "0")}/${String(method.exp_year).slice(-2)}`
        : undefined,
    name: method.holder_name ?? undefined,
    isDefault: method.is_default,
    paypalEmail: method.paypal_email,
   expMonth: method.exp_month ? Number(method.exp_month) : null,
expYear: method.exp_year ? Number(method.exp_year) : null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <EarningStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EarningStatisticChart />
        </div>

        <PaymentCardsCarousel cards={bankCards} />
      </div>

      {isPayoutError && (
        <div className="flex items-center justify-between rounded-md border border-red-200 p-3 text-sm">
          <p>Failed to load payout methods.</p>
          <button type="button" onClick={() => refetchPayoutMethods()}>
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WithdrawMoney
          methods={paymentMethods}
          balance={summary.current_balance}
          minWithdraw={summary.min_withdrawal}
        />

        <WithdrawHistory />
      </div>
    </div>
  );
}
