"use client";

import { Heart, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useWishlistMembership, useWishlistUpdate } from "../hooks/use-wishlist";

interface WishlistButtonProps {
  courseId: number;
  iconOnly?: boolean;
  className?: string;
}

export function WishlistButton({ courseId, iconOnly = false, className }: WishlistButtonProps) {
  const t = useTranslations("wishlist");
  const router = useRouter();
  const validId = Number.isSafeInteger(courseId) && courseId > 0;
  const membership = useWishlistMembership(validId);
  const update = useWishlistUpdate(courseId);

  if (membership.role === "admin" || !validId) return null;

  const isSaved = membership.enabled && (membership.data?.has(courseId) ?? false);
  const label = isSaved ? t("remove") : t("add");

  return (
    <Button
      type="button"
      variant="outline"
      size={iconOnly ? "icon-sm" : "xs"}
      aria-label={label}
      aria-pressed={isSaved}
      title={iconOnly ? label : undefined}
      disabled={membership.status === "loading" || membership.isLoading || update.pending}
      className={cn("cursor-pointer rounded-sm", isSaved && "text-[#FF6636]", className)}
      onClick={() => {
        if (!membership.enabled) {
          router.push("/login");
          return;
        }
        if (!update.pending) update.mutate({ operation: "toggle", id: courseId });
      }}
    >
      {update.pending ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart className="size-4" fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
      )}
      {!iconOnly && label}
    </Button>
  );
}
