
"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  getWishlist,
  removeWishlistCourse,
} from "../services/wishlist.service";

export const useWishlist = () => {
  const { data: session, status } = useSession();

  return useQuery({
    queryKey: ["wishlist"],
    queryFn: () => getWishlist(session!.accessToken!),
    enabled: status === "authenticated" && !!session?.accessToken,
  });
};

export const useRemoveWishlistCourse = () => {
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: number) =>
      removeWishlistCourse(courseId, session!.accessToken!),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["wishlist"],
      });
    },
  });
};
