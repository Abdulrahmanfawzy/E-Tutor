
"use client";

import { useQuery } from "@tanstack/react-query";

import { getContacts } from "../services/contacts.service";

export const useContacts = () => {
  return useQuery({
    queryKey: ["contacts"],
    queryFn: getContacts,
  });
};
