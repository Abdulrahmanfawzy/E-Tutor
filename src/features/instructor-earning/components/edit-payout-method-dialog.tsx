"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { updatePayoutMethod } from "@/features/instructor-earning/actions/update-payout-method";
import type { PaymentMethod } from "../types/earning.types";

type Props = {
  method: PaymentMethod | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function EditPayoutMethodDialog({
  method,
  open,
  onOpenChange,
}: Props) {
  const t = useTranslations("instructorEarning.editPayout");
  const queryClient = useQueryClient();

  const [holderName, setHolderName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");

  useEffect(() => {
    if (!method) return;

    setHolderName(method.name ?? "");
    setExpiry(
      method.expMonth && method.expYear
        ? `${String(method.expMonth).padStart(2, "0")}/${String(method.expYear).slice(-2)}`
        : "",
    );
    setPaypalEmail(method.paypalEmail ?? "");
  }, [method]);

  const mutation = useMutation({
    mutationFn: (payload: Parameters<typeof updatePayoutMethod>[1]) =>
      updatePayoutMethod(method!.id, payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["instructor-payout-methods"],
      });

      onOpenChange(false);
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!method) return;

    if (method.type === "paypal") {
      mutation.mutate({
        paypal_email: paypalEmail,
      });

      return;
    }

    const [month, year] = expiry.split("/");

    if (
      !/^\d{2}\/\d{2}$/.test(expiry) ||
      Number(month) < 1 ||
      Number(month) > 12 ||
      Number(year) === 0
    ) {
      return;
    }

    mutation.mutate({
      holder_name: holderName.trim(),
      exp_month: Number(month),
      exp_year: 2000 +  Number(year),
    });
  }

  if (!method) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            {method.type === "paypal" ? (
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-paypal-email">{t("paypalEmail")}</Label>
                <Input
                  id="edit-paypal-email"
                  type="email"
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  required
                />
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="edit-holder-name">{t("holderName")}</Label>
                  <Input
                    id="edit-holder-name"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="edit-expiry">{t("expiry")}</Label>
                  <Input
                    id="edit-expiry"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    required
                  />
                </div>
              </>
            )}

            {mutation.isError && (
              <p className="text-sm text-red-500">{mutation.error.message}</p>
            )}
          </div>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
            >
              {t("cancel")}
            </Button>

            <Button
              type="submit"
              disabled={mutation.isPending}
              className="bg-button-primary text-white hover:bg-button-primary-hover"
            >
              {mutation.isPending ? "Saving..." : t("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
