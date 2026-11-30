"use client";

import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useFormatter, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getPurchaseDetails } from "./api";
import type { PurchaseSummary } from "./types";

function PurchaseDetailsPanel({ orderId, userId }: { orderId: number; userId?: string }) {
  const t = useTranslations("purchaseHistory");
  const format = useFormatter();
  const details = useQuery({
    queryKey: ["purchase-history", userId, "order", orderId],
    queryFn: () => getPurchaseDetails(orderId),
    staleTime: 60_000,
  });

  if (details.isPending) {
    return <p role="status" className="border-t border-gray-100 p-4 text-sm text-gray-500">{t("loadingDetails")}</p>;
  }

  if (details.isError) {
    return (
      <div role="alert" className="space-y-3 border-t border-gray-100 p-4 text-sm text-red-700">
        <p>{t("detailsError")}</p>
        <Button type="button" size="sm" variant="outline" onClick={() => void details.refetch()}>{t("retry")}</Button>
      </div>
    );
  }

  const order = details.data;
  const amount = (value: number) => format.number(value, { style: "currency", currency: order.currency });
  const paymentMethod = order.payment?.method;

  return (
    <div className="grid gap-4 border-t border-gray-100 md:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]">
      <ul className="divide-y divide-gray-100 px-4">
        {order.items.map(({ id, course, gift, price, original_price }) => (
          <li key={id} className="flex items-start gap-3 py-4">
            {course?.thumbnail_url && (
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded bg-gray-100">
                <Image src={course.thumbnail_url} alt="" fill sizes="80px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-medium text-gray-900">
                {course?.slug ? (
                  <Link href={`/course-list/${course.slug}`} className="hover:underline">{course.title}</Link>
                ) : course?.title ?? t("courseUnavailable")}
              </p>
              {course?.instructor && <p className="text-xs text-gray-600">{t("courseBy", { name: course.instructor.name })}</p>}
              {gift && (
                <p className="break-words text-xs text-gray-600">
                  {t("giftFor", { recipient: gift.recipient_name || gift.recipient_email || t("recipient") })}
                  {" · "}
                  {t.has(`giftStatus.${gift.status}`) ? t(`giftStatus.${gift.status}`) : gift.status}
                </p>
              )}
            </div>
            <div className="shrink-0 text-end text-xs">
              <span className="block font-semibold text-orange-700">{amount(price)}</span>
              {original_price > price && <del className="text-gray-500">{amount(original_price)}</del>}
            </div>
          </li>
        ))}
      </ul>

      <div className="space-y-4 border-t border-gray-100 p-4 md:border-s md:border-t-0">
        <h3 className="text-sm font-semibold text-gray-900">{t("orderDetails")}</h3>
        <dl className="space-y-2 text-sm text-gray-700">
          <div className="flex justify-between gap-4"><dt>{t("subtotal")}</dt><dd>{amount(order.subtotal)}</dd></div>
          {order.discount > 0 && (
            <div className="flex justify-between gap-4">
              <dt>{t("discount")} {order.coupon_code && <bdi>({order.coupon_code})</bdi>}</dt>
              <dd>{amount(-order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4"><dt>{t("tax")}</dt><dd>{amount(order.tax)}</dd></div>
          <div className="flex justify-between gap-4 border-t border-gray-100 pt-2 font-semibold text-gray-900">
            <dt>{t("total")}</dt><dd>{amount(order.total)}</dd>
          </div>
        </dl>
        {paymentMethod && (
          <div className="space-y-1 border-t border-gray-100 pt-3 text-xs text-gray-600">
            <p className="font-medium text-gray-900">
              {t.has(`methods.${paymentMethod}`) ? t(`methods.${paymentMethod}`) : paymentMethod}
              {order.payment?.brand && <span className="ms-2 uppercase">{order.payment.brand}</span>}
            </p>
            {order.payment?.masked && <p><bdi>{order.payment.masked}</bdi></p>}
            {order.payment?.holder_name && <p>{order.payment.holder_name}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

interface PurchaseItemProps {
  purchase: PurchaseSummary;
  userId?: string;
  open: boolean;
  onToggle: () => void;
}

export default function PurchaseItem({ purchase, userId, open, onToggle }: PurchaseItemProps) {
  const t = useTranslations("purchaseHistory");
  const format = useFormatter();
  const panelId = useId();
  const date = new Date(purchase.paid_at ?? purchase.created_at);
  const method = purchase.paymentMethod;

  return (
    <article className="border-b border-gray-100">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-4 text-start hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-orange-500"
      >
        <span className="min-w-0 space-y-2">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-gray-900">
            <bdi>{purchase.number}</bdi>
            {Number.isFinite(date.getTime()) && (
              <time dateTime={date.toISOString()} className="text-xs font-normal text-gray-600">
                {format.dateTime(date, { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" })}
              </time>
            )}
          </span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
            <span>{t("courses", { count: purchase.items_count })}</span>
            <span className="font-medium text-orange-700">
              {format.number(purchase.total, { style: "currency", currency: purchase.currency })}
            </span>
            <span>{t.has(`status.${purchase.status}`) ? t(`status.${purchase.status}`) : purchase.status}</span>
            {method && <span>{t.has(`methods.${method}`) ? t(`methods.${method}`) : method}</span>}
            {purchase.is_gift && <span>{t("gift")}</span>}
          </span>
        </span>
        <ChevronDown className={`size-4 shrink-0 transition-transform ${open ? "rotate-180 text-orange-700" : "text-gray-500"}`} aria-hidden="true" />
      </button>
      <div id={panelId} hidden={!open}>
        {open && <PurchaseDetailsPanel orderId={purchase.id} userId={userId} />}
      </div>
    </article>
  );
}
