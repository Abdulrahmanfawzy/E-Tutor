import type { LucideIcon } from "lucide-react";
export type EarningStat = {
  labelKey: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
};


export type BankCardData = {
  id: number;
  number: string;
  expires: string;
  name: string;
};

export type PaymentMethod = {
  id: number;
  type: string;
  number?: string;
  expires?: string;
  name?: string;
  isDefault?: boolean;
  paypalEmail?: string | null;
  expMonth?: number | null;
  expYear?: number | null;
};


export type WithdrawStatus = "pending" | "completed" | "canceled"|"rejected";

export type WithdrawRecord = {
  id: number;
  date: string;
  method: string;
  amount: string;
  status: WithdrawStatus;
};


export interface EarningsSummaryResponse {
  success: boolean;
  message: string;
  data: {
    total_revenue: number;
    current_balance: number;
    total_withdrawals: number;
    pending_withdrawals: number;
    today_revenue: number;
    min_withdrawal: number;
    currency: string;
  };
}

export type EarningPeriod = "week" | "month" | "year";

export interface EarningsStatisticsResponse {
  success: boolean;
  message: string;
  data: {
    period: EarningPeriod;
    total: number;
    series: {
      key: string;
      label: string;
      value: number;
    }[];
  };
}
export type PayoutMethodType = "visa" | "mastercard" | "paypal";

export interface PayoutMethod {
  id: number;
  type: PayoutMethodType;
  holder_name: string | null;
  brand: string | null;
  last4: string | null;
  masked_number: string | null;
  exp_month: number | string | null;
  exp_year: number | string | null;
  paypal_email: string | null;
  is_default: boolean;
  created_at?: string;
}

export interface PayoutMethodsResponse {
  success: boolean;
  message: string;
  data: PayoutMethod[];
}
export interface AddPayoutMethodResponse {
  success: boolean;
  message: string;
  data: PayoutMethod & {
    created_at: string;
  };
}

export type UpdatePayoutMethodPayload = {
  holder_name?: string;
  exp_month?: number;
  exp_year?: number;
  paypal_email?: string;
  is_default?: boolean;
};

export interface WithdrawalResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    amount: number;
    status: "pending" | "completed" | "canceled" | "rejected";
    can_cancel: boolean;
    method: PayoutMethod;
    note: string | null;
    requested_at: string;
    processed_at: string | null;
  };
}



export type WithdrawalStatus =
  | "pending"
  | "completed"
  | "canceled"
  | "rejected";

export interface Withdrawal {
  id: number;
  amount: number;
  status: WithdrawalStatus;
  can_cancel: boolean;
  method: PayoutMethod;
  note: string | null;
  requested_at: string;
  processed_at: string | null;
}

export interface WithdrawalsResponse {
  success: boolean;
  message: string;
  data: {
    data: Withdrawal[];
    links: {
      first: string | null;
      last: string | null;
      prev: string | null;
      next: string | null;
    };
    meta: {
      current_page: number;
      from: number | null;
      last_page: number;
      per_page: number;
      to: number | null;
      total: number;
    };
  };
}

export interface GetWithdrawalsParams {
  status?: WithdrawalStatus;
  per_page?: number;
  page?: number;
}
