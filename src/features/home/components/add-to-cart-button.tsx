"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useAddToCart,
  useCart,
} from "@/features/shopping-cart/hooks/use-cart";
import { useRolePermissions } from "@/lib/permissions/client";
import { useRouter } from "@/i18n/navigation";

import type { Course } from "../types/home.types";

interface AddToCartButtonProps {
  course: Course;
  iconOnly?: boolean;
  className?: string;
  onLoginDialogOpenChange?: (open: boolean) => void;
}

/**
 * Adds a home-page course to the authenticated cart.
 * Guests are prompted to sign in instead of adding the course locally.
 */
export function AddToCartButton({
  course,
  iconOnly = false,
  className,
  onLoginDialogOpenChange,
}: AddToCartButtonProps) {
  const t = useTranslations("home.cartActions");
  const router = useRouter();
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false);

  const {
    isAuthenticated,
    isAuthLoading,
    isLoading: isCartLoading,
    isCourseInCart,
  } = useCart();
  const { isAdmin } = useRolePermissions();
  const { mutate: addToCart, isPending } = useAddToCart();

  const isInCart = isAuthenticated && isCourseInCart(course.id);
  const isDisabled = isAuthLoading || isCartLoading || isPending;

  const handleLoginDialogOpenChange = (open: boolean) => {
    setIsLoginDialogOpen(open);
    onLoginDialogOpenChange?.(open);
  };

  const label = isPending
    ? t("adding")
    : isInCart
      ? t("goToCart")
      : t("addToCart");

  const handleClick = () => {
    if (isDisabled) return;

    if (isAdmin) {
      toast.error(t("adminNotAllowed"));
      return;
    }

    if (!isAuthenticated) {
      handleLoginDialogOpenChange(true);
      return;
    }

    if (isInCart) {
      router.push("/cart");
      return;
    }

    if (!Number.isInteger(course.id) || course.id <= 0) return;

    addToCart(course.id, {
      onSuccess: () => toast.success(t("addedToCart")),
      onError: (error) => toast.error(error.message || t("addFailed")),
    });
  };

  return (
    <>
      {iconOnly ? (
        <button
          type="button"
          onClick={handleClick}
          disabled={isDisabled}
          aria-label={label}
          title={label}
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-sm bg-[#FFF0EB] text-[#FF6636] transition hover:bg-[#FFE2D9] disabled:cursor-not-allowed disabled:opacity-60",
            className,
          )}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShoppingCart className="h-4 w-4" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          disabled={isDisabled}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-sm bg-[#FFF0EB] py-2.5 text-[11px] font-semibold text-[#FF6636] transition hover:bg-[#FFE2D9] disabled:cursor-not-allowed disabled:opacity-60",
            className,
          )}
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <ShoppingCart className="h-3.5 w-3.5" />
          )}
          {label}
        </button>
      )}

      <Dialog
        open={isLoginDialogOpen}
        onOpenChange={handleLoginDialogOpenChange}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("loginTitle")}</DialogTitle>
            <DialogDescription>{t("loginDescription")}</DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleLoginDialogOpenChange(false)}
            >
              {t("cancel")}
            </Button>

            <Button
              type="button"
              className="bg-[#FF6636] text-white hover:bg-[#e95327]"
              onClick={() => {
                handleLoginDialogOpenChange(false);
                router.push("/login");
              }}
            >
              {t("login")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
