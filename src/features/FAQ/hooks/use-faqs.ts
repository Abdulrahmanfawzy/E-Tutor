"use client";

import { useQuery } from "@tanstack/react-query";
import { getFaqs } from "../services/faqs.service";

export const useFaqs = (audience: "student" | "instructor" = "student") => {
  return useQuery({
    queryKey: ["faqs", audience],
    queryFn: () => getFaqs(audience),
  });
};