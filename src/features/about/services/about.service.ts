
import { apiRequest } from "@/lib/api";

import type { AboutResponse } from "../types/about.types";

export const getAbout = () => {
  return apiRequest<AboutResponse>("/about");
};
