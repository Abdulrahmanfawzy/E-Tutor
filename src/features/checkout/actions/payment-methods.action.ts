"use server";

import { requirePermission } from "@/lib/permissions/server";
import {
    createStudentPaymentMethod,
    deleteStudentPaymentMethod,
    getStudentPaymentMethods,
    setStudentDefaultPaymentMethod,
} from "../api/payment-methods.api";
import type { CreatePaymentMethodInput, SavedCard } from "../types/checkout.types";

/** All actions are reachable directly, so apply the checkout permission. */
export async function getStudentPaymentMethodsAction(): Promise<SavedCard[]> {
    await requirePermission("checkout");
    return getStudentPaymentMethods();
}

export async function createPaymentMethodAction(
    input: CreatePaymentMethodInput,
): Promise<SavedCard | null> {
    await requirePermission("checkout");
    return createStudentPaymentMethod(input);
}

export async function setDefaultPaymentMethodAction(
    paymentMethodId: number,
): Promise<void> {
    await requirePermission("checkout");
    await setStudentDefaultPaymentMethod(paymentMethodId);
}

export async function deletePaymentMethodAction(
    paymentMethodId: number,
): Promise<void> {
    await requirePermission("checkout");
    await deleteStudentPaymentMethod(paymentMethodId);
}
