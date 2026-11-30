export interface PurchaseSummary {
  id: number;
  number: string;
  status: string;
  is_gift: boolean;
  total: number;
  currency: string;
  items_count: number;
  paid_at: string | null;
  created_at: string;
  paymentMethod: string | null;
}

export interface PurchaseHistoryPage {
  orders: PurchaseSummary[];
  currentPage: number;
  lastPage: number;
}

export interface PurchasePayment {
  method: string;
  brand: string | null;
  masked: string | null;
  holder_name: string | null;
}

export interface PurchaseLine {
  id: number;
  price: number;
  original_price: number;
  course: {
    slug: string;
    title: string;
    thumbnail_url: string | null;
    instructor: { name: string } | null;
  } | null;
  gift: {
    recipient_name: string | null;
    recipient_email: string | null;
    status: string;
  } | null;
}

export interface PurchaseDetails {
  number: string;
  currency: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  coupon_code: string | null;
  payment: PurchasePayment | null;
  items: PurchaseLine[];
}
