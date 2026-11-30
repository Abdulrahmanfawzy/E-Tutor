import { apiRequest } from "@/lib/api";
import type { FaqsResponse } from "../types/faqs.types";

export const getFaqs = (audience: "student" | "instructor") => {
  return apiRequest<FaqsResponse>(
    `/faqs?audience=${audience}`
  );
};