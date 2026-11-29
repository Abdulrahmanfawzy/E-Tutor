"use server";

import { requirePermission } from "@/lib/permissions/server";
import { getStudentPaymentMethods } from "../api/payment-methods.api";
import type { SavedCard } from "../types/checkout.types";

/** Reachable directly from the client, so apply the checkout permission. */
export async function getStudentPaymentMethodsAction(): Promise<SavedCard[]> {
    await requirePermission("checkout");
    return getStudentPaymentMethods();
}
