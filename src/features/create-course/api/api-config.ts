import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";

import type { ApiResponse } from "../types/course-api.types";

export function getApiBaseUrl(): string {
  const baseUrl = process.env.API;

  if (!baseUrl) {
    throw new Error("Missing API_BASE_URL environment variable.");
  }

  return baseUrl.replace(/\/+$/, "");
}

interface ApiRequestOptions extends RequestInit {
  authenticated?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    authenticated = true,
    headers: requestHeaders,
    ...requestOptions
  } = options;

  const headers = new Headers(requestHeaders);

  headers.set("Accept", "application/json");

  if (authenticated) {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      throw new Error("You must be authenticated to access instructor APIs.");
    }

    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  if (
    requestOptions.body !== undefined &&
    typeof requestOptions.body === "string"
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    ...requestOptions,
    headers,
    cache: "no-store",
  });

  let payload: ApiResponse<T>;

  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error(
      `API returned an invalid response. HTTP ${response.status}.`,
    );
  }

  if (!response.ok || !payload.success) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    throw new Error(
      payload.message || `API request failed. HTTP ${response.status}.`,
    );
  }

  return payload;
}
