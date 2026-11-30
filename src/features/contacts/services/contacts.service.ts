
import { apiRequest } from "@/lib/api";

import type { ContactResponse } from "../types/contacts.types";

export const getContacts = () => {
  return apiRequest<ContactResponse>("/contact");
};
