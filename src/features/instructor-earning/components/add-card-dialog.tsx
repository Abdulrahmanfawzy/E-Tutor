
"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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

import { addPayoutMethod } from "@/features/instructor-earning/actions/add-payout-method";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type PaymentType = "card" | "paypal";

export default function AddCardDialog({ open, onOpenChange }: Props) {
  const t = useTranslations("instructorEarning.addCard");
  const queryClient = useQueryClient();

  const [paymentType, setPaymentType] = useState<PaymentType>("card");

  const [holderName, setHolderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");

  const mutation = useMutation({
    mutationFn: addPayoutMethod,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["instructor-payout-methods"],
      });

      setHolderName("");
      setCardNumber("");
      setExpiry("");
      setCvc("");
      setPaypalEmail("");
      setPaymentType("card");

      onOpenChange(false);
    },
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (paymentType === "paypal") {
      mutation.mutate({
        type: "paypal",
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
      type: "card",
      holder_name: holderName.trim(),
      card_number: cardNumber.replace(/\s/g, ""),
      exp_month: Number(month),
      exp_year: Number(year),
      cvc,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>{t("paymentType")}</Label>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={paymentType === "card" ? "default" : "outline"}
                  onClick={() => setPaymentType("card")}
                >
                  Card
                </Button>

                <Button
                  type="button"
                  variant={paymentType === "paypal" ? "default" : "outline"}
                  onClick={() => setPaymentType("paypal")}
                >
                  PayPal
                </Button>
              </div>
            </div>

            {paymentType === "card" ? (
              <>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-name">{t("name")}</Label>
                  <Input
                    id="card-name"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder={t("namePlaceholder")}
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="card-number">{t("cardNumber")}</Label>
                  <Input
                    id="card-number"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    inputMode="numeric"
                    placeholder={t("cardNumberPlaceholder")}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="card-expiry">{t("expiry")}</Label>
                    <Input
                      id="card-expiry"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      placeholder="MM/YY"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="card-cvc">{t("cvc")}</Label>
                    <Input
                      id="card-cvc"
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value)}
                      inputMode="numeric"
                      placeholder={t("cvcPlaceholder")}
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Label htmlFor="paypal-email">{t("paypalEmail")}</Label>
                <Input
                  id="paypal-email"
                  type="email"
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  placeholder={t("paypalEmailPlaceholder")}
                  required
                />
              </div>
            )}

            {mutation.isError && (
              <p className="text-sm text-red-500">
                {mutation.error.message}
              </p>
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
              {mutation.isPending ? "Adding..." : t("submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
