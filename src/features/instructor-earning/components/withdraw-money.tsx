
"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Pencil, Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import DashboardCard from "@/features/instructor-dashboard/components/dashboard-card";

import type { PaymentMethod } from "../types/earning.types";
import EditPayoutMethodDialog from "./edit-payout-method-dialog";

import { setDefaultPayoutMethod } from "../actions/set-default-payout-method";
import { deletePayoutMethod } from "../actions/delete-payout-method";
import { requestWithdrawal } from "../actions/request-withdrawal";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Props = {
  methods: PaymentMethod[];
  balance: number;
  minWithdraw: number;
};

export default function WithdrawMoney({
  methods,
  balance,
  minWithdraw,
}: Props) {
  const t = useTranslations("instructorEarning.withdraw");
  const locale = useLocale();
  const queryClient = useQueryClient();

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(value);

  const [selected, setSelected] = useState<number | undefined>(
    () => methods.find((method) => method.isDefault)?.id ?? methods[0]?.id
  );

  const [editOpen, setEditOpen] = useState(false);
  const [editingMethod, setEditingMethod] =
    useState<PaymentMethod | null>(null);

  const [deletingMethod, setDeletingMethod] =
    useState<PaymentMethod | null>(null);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");

  const defaultMutation = useMutation({
    mutationFn: setDefaultPayoutMethod,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["instructor-payout-methods"],
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deletePayoutMethod,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["instructor-payout-methods"],
      });
    },
  });

  const withdrawalMutation = useMutation({
    mutationFn: requestWithdrawal,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["instructor-earnings-summary"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["instructor-withdrawals"],
        }),
      ]);

      setWithdrawOpen(false);
      setWithdrawAmount("");
    },
  });

  useEffect(() => {
    setSelected(
      methods.find((method) => method.isDefault)?.id ?? methods[0]?.id
    );
  }, [methods]);

  const amount = Number(withdrawAmount);

  const amountError =
    withdrawAmount !== "" &&
    (amount < minWithdraw || amount > balance);

  const canWithdraw =
    balance >= minWithdraw &&
    methods.length > 0 &&
    selected !== undefined;

  const handleWithdrawal = () => {
    if (!selected || amount < minWithdraw || amount > balance) return;

    withdrawalMutation.mutate({
      amount,
      payout_method_id: selected,
    });
  };

  return (
    <>
      <DashboardCard title={t("title")} action={null}>
        <div className="flex flex-col gap-4">
          <p className="text-label-sm text-gray-500">
            {t("paymentMethod")}
          </p>

          {methods.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {methods.map((method) => {
                const active = method.id === selected;

                return (
                  <li
                    key={method.id}
                    className={cn(
                      "flex items-center gap-2 rounded-md border p-3",
                      active ? "border-green-400" : "border-gray-100"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(method.id)}
                      className="flex flex-1 items-center gap-4 text-start text-label-sm"
                    >
                      <span className="w-20 font-semibold capitalize">
                        {method.type}
                      </span>

                      {method.type === "paypal" ? (
                        <span className="flex-1 text-gray-500">
                          {method.paypalEmail ?? t("paypalNote")}
                        </span>
                      ) : (
                        <>
                          <span className="flex-1">{method.number}</span>
                          <span>{method.expires}</span>
                          <span>{method.name}</span>
                        </>
                      )}

                      {method.isDefault && (
                        <span className="text-xs text-green-600">
                          Default
                        </span>
                      )}

                      {active && (
                        <Check
                          size={16}
                          className="rounded-full bg-green-400 p-0.5 text-white"
                        />
                      )}
                    </button>

                    {!method.isDefault && (
                      <button
                        type="button"
                        onClick={() => defaultMutation.mutate(method.id)}
                        disabled={defaultMutation.isPending}
                        className="text-xs text-button-primary"
                      >
                        Set Default
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setEditingMethod(method);
                        setEditOpen(true);
                      }}
                      aria-label="Edit payment method"
                      className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingMethod(method)}
                      disabled={deleteMutation.isPending}
                      aria-label="Delete payment method"
                      className="rounded-md p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-gray-500">
              No payment methods available. Add a payout method first.
            </p>
          )}

          <div className="flex items-center justify-between border-t border-gray-100 pt-4">
            <div>
              <p className="text-heading-7">
                {formatCurrency(balance)}
              </p>
              <p className="text-label-sm text-gray-500">
                {t("currentBalance")}
              </p>
            </div>

            <Button
              disabled={!canWithdraw}
              onClick={() => setWithdrawOpen(true)}
              className="bg-button-primary px-6 text-white hover:bg-button-primary-hover"
            >
              {t("withdrawMoney")}
            </Button>
          </div>
        </div>
      </DashboardCard>

      <EditPayoutMethodDialog
        method={editingMethod}
        open={editOpen}
        onOpenChange={setEditOpen}
      />

      {/* Delete confirmation */}
      <Dialog
        open={!!deletingMethod}
        onOpenChange={(open) => {
          if (!open) setDeletingMethod(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Payment Method</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this payment method?
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingMethod(null)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => {
                if (deletingMethod) {
                  deleteMutation.mutate(deletingMethod.id, {
                    onSuccess: () => setDeletingMethod(null),
                  });
                }
              }}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Withdrawal dialog */}
      <Dialog
        open={withdrawOpen}
        onOpenChange={(open) => {
          setWithdrawOpen(open);

          if (!open) {
            setWithdrawAmount("");
            withdrawalMutation.reset();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Money</DialogTitle>
            <DialogDescription>
              Enter the amount you want to withdraw.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-3">
            <div>
              <Label htmlFor="withdraw-amount">Amount (USD)</Label>
              <Input
                id="withdraw-amount"
                type="number"
                min={minWithdraw}
                max={balance}
                step="0.01"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>

            <div className="text-sm text-gray-500">
              <p>Minimum withdrawal: {formatCurrency(minWithdraw)}</p>
              <p>Available balance: {formatCurrency(balance)}</p>
            </div>

            {amountError && (
              <p className="text-sm text-red-500">
                Amount must be between {formatCurrency(minWithdraw)} and{" "}
                {formatCurrency(balance)}.
              </p>
            )}

            {withdrawalMutation.isError && (
              <p className="text-sm text-red-500">
                {withdrawalMutation.error.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setWithdrawOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={
                !withdrawAmount ||
                amountError ||
                amount <= 0 ||
                withdrawalMutation.isPending
              }
              onClick={handleWithdrawal}
              className="bg-button-primary text-white hover:bg-button-primary-hover"
            >
              {withdrawalMutation.isPending
                ? "Processing..."
                : "Confirm Withdrawal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
