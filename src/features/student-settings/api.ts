"use server";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type { StudentProfile } from "./types";

type ApiResponse<T> = {
  success: boolean;
  message: string | null;
  data: T;
  errors?: Record<string, string[]>;
};

async function requestProfile<T>(init: RequestInit): Promise<T> {
  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated.");
  const baseUrl = process.env.API?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("API is not configured.");

  const response = await fetch(`${baseUrl}/api/v1/account/profile`, {
    ...init,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });

  const json = (await response.json().catch(() => ({} as never))) as ApiResponse<T>;
  if (!response.ok || !json.success) {
    const firstError = json.errors
      ? Object.values(json.errors)[0]?.[0]
      : null;
    throw new Error(firstError ?? json.message ?? `Request failed (${response.status})`);
  }
  return json.data;
}

export async function getStudentProfile(): Promise<StudentProfile> {
  return requestProfile<StudentProfile>({ method: "GET" });
}

export async function updateStudentProfile(formData: FormData): Promise<StudentProfile> {
  const token = await getAccessToken();
  if (!token) throw new Error("Not authenticated.");
  const baseUrl = process.env.API?.replace(/\/+$/, "");
  if (!baseUrl) throw new Error("API is not configured.");

  const response = await fetch(`${baseUrl}/api/v1/account/profile`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: formData,
    cache: "no-store",
  });

  const json = (await response.json().catch(() => ({} as never))) as ApiResponse<StudentProfile>;
  if (!response.ok || !json.success) {
    const firstError = json.errors
      ? Object.values(json.errors)[0]?.[0]
      : null;
    throw new Error(firstError ?? json.message ?? `Request failed (${response.status})`);
  }
  return json.data;
}