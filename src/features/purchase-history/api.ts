"use server";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { requirePermission } from "@/lib/permissions/server";
import type {
  PurchaseDetails,
  PurchaseHistoryPage,
  PurchasePayment,
  PurchaseSummary,
} from "./types";

type PurchaseResource = Omit<PurchaseSummary, "paymentMethod"> & {
  payment: PurchasePayment | null;
};

interface PurchasePageResource {
  data: PurchaseResource[];
  meta: { current_page: number; last_page: number };
}

async function requestPurchases<T>(path: string): Promise<T> {
  await requirePermission("viewPurchaseHistory");
  const token = await getAccessToken();
  const baseUrl = process.env.API?.replace(/\/+$/, "");
  if (!token || !baseUrl) throw new Error("Purchase history is unavailable.");

  const response = await fetch(`${baseUrl}/api/v1/student/purchases${path}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) throw new Error("Could not retrieve purchases.");

  const result = (await response.json()) as { success: boolean; data: T };
  if (!result.success || result.data == null) throw new Error("Invalid purchase response.");
  return result.data;
}

export async function getPurchaseHistory(page: number): Promise<PurchaseHistoryPage> {
  if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid page.");

  const result = await requestPurchases<PurchasePageResource>(page === 1 ? "" : `?page=${page}`);
  return {
    orders: result.data.map((order) => ({
      id: order.id,
      number: order.number,
      status: order.status,
      is_gift: order.is_gift,
      total: order.total,
      currency: order.currency,
      items_count: order.items_count,
      paid_at: order.paid_at,
      created_at: order.created_at,
      paymentMethod: order.payment?.method ?? null,
    })),
    currentPage: result.meta.current_page,
    lastPage: result.meta.last_page,
  };
}

export async function getPurchaseDetails(orderId: number): Promise<PurchaseDetails> {
  if (!Number.isSafeInteger(orderId) || orderId < 1) throw new Error("Invalid order ID.");

  const order = await requestPurchases<PurchaseDetails & { id: number }>(`/${orderId}`);
  if (order.id !== orderId || !Array.isArray(order.items)) throw new Error("Invalid order response.");

  return {
    number: order.number,
    currency: order.currency,
    subtotal: order.subtotal,
    discount: order.discount,
    tax: order.tax,
    total: order.total,
    coupon_code: order.coupon_code,
    payment: order.payment && {
      method: order.payment.method,
      brand: order.payment.brand,
      masked: order.payment.masked,
      holder_name: order.payment.holder_name,
    },
    items: order.items.map(({ id, price, original_price, course, gift }) => ({
      id,
      price,
      original_price,
      course: course && {
        slug: course.slug,
        title: course.title,
        thumbnail_url: course.thumbnail_url,
        instructor: course.instructor && { name: course.instructor.name },
      },
      gift: gift && {
        recipient_name: gift.recipient_name,
        recipient_email: gift.recipient_email,
        status: gift.status,
      },
    })),
  };
}
