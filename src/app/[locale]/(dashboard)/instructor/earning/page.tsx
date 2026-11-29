"use client";
import EarningStats from "@/features/instructor-earning/components/earning-stats";
import EarningStatisticChart from "@/features/instructor-earning/components/earning-statistic-chart";
import PaymentCardsCarousel from "@/features/instructor-earning/components/payment-cards-carousel";
import WithdrawMoney from "@/features/instructor-earning/components/withdraw-money";
import WithdrawHistory from "@/features/instructor-earning/components/withdraw-history";

import { useQuery } from "@tanstack/react-query";
import { getEarningsSummary } from "@/features/instructor-earning/api/get-earnings-summary";
import LoadingSkeleton from "@/components/common/loading-skeleton";
import { BANK_CARDS, CURRENT_BALANCE, EARNING_STATS_CONFIG, MIN_WITHDRAW, PAYMENT_METHODS } from "@/features/instructor-earning/data/mock-earning";
import { useLocale } from "next-intl";


export default function Page() {
  const locale = useLocale();

  const {
    data: response,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["instructor-earnings-summary"],
    queryFn: getEarningsSummary,
  });

  if (isLoading) {
    return <LoadingSkeleton/>;
  }

  if (isError || !response?.success) {
    return (
      <div>
        <p>Failed to load earnings.</p>
        <button type="button" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    );
  }

  const summary = response.data;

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


  return (
   <>
  <div className="flex flex-col gap-6">
      <EarningStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><EarningStatisticChart /></div>
        <PaymentCardsCarousel cards={BANK_CARDS} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <WithdrawMoney methods={PAYMENT_METHODS} balance={CURRENT_BALANCE} minWithdraw={MIN_WITHDRAW} />
        <WithdrawHistory   methods={PAYMENT_METHODS}
  balance={summary.current_balance}
  minWithdraw={summary.min_withdrawal}
 />
      </div>
    </div>
   </>
   

  )
}
