import { apiRequest } from "@/lib/api";
import type { HomeResponse } from "../types/home.types";

export const getHome = async (): Promise<HomeResponse> => {
  return apiRequest<HomeResponse>("/home");
};