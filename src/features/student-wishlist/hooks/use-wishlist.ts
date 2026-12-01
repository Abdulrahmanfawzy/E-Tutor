"use client";

import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { canUseWishlist, resolveAppRole } from "@/lib/permissions/roles";
import { getWishlist, getWishlistCourseIds, updateWishlist } from "../services/wishlist.service";

function useWishlistAccount() {
  const { data: session, status } = useSession();
  const role = resolveAppRole(session?.user);
  return {
    status,
    role,
    enabled: status === "authenticated" && canUseWishlist(role),
    queryKey: ["wishlist", session?.user.id] as const,
  };
}

export function useWishlist(page: number) {
  const { queryKey, enabled } = useWishlistAccount();
  return useQuery({
    queryKey: [...queryKey, "page", page],
    queryFn: () => getWishlist(page),
    enabled,
    staleTime: 30_000,
  });
}

export function useWishlistMembership(enabled: boolean) {
  const account = useWishlistAccount();
  const query = useQuery({
    queryKey: [...account.queryKey, "course-ids"],
    queryFn: async () => new Set(await getWishlistCourseIds()),
    enabled: account.enabled && enabled,
    staleTime: 30_000,
  });

  return { ...query, ...account };
}

export function useWishlistUpdate(courseId?: number) {
  const { queryKey } = useWishlistAccount();
  const client = useQueryClient();
  const t = useTranslations("wishlist");
  const mutationKey = [...queryKey, "update", courseId] as const;
  const pending = useIsMutating({ mutationKey, exact: true }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ operation, id }: {
      operation: Parameters<typeof updateWishlist>[0];
      id: number;
    }) => updateWishlist(operation, id),
    onSuccess: (isSaved) => {
      if (typeof isSaved === "boolean") {
        toast.success(t(isSaved ? "added" : "removed"));
      }
    },
    onError: () => toast.error(t("updateError")),
    onSettled: () => client.invalidateQueries({ queryKey }),
  });

  return { ...mutation, pending };
}
