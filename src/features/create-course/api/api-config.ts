import "server-only";

import type { ApiResponse } from "../types/course-api.types";

const INSTRUCTOR_API_TOKEN =
  "33|ao9lIPhtRq1m4KZbpGgqvDl6zT4Weznntj9fG1bJ0f202476";

export function getApiBaseUrl(): string {
  const baseUrl = process.env.API_BASE_URL;

  if (!baseUrl) {
    throw new Error("Missing API_BASE_URL environment variable.");
  }

  return baseUrl.replace(/\/+$/, "");
}

export function getInstructorApiToken(): string {
  if (!INSTRUCTOR_API_TOKEN || INSTRUCTOR_API_TOKEN.startsWith("REPLACE_")) {
    throw new Error("Please configure your temporary instructor bearer token.");
  }

  return INSTRUCTOR_API_TOKEN;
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
    headers.set("Authorization", `Bearer ${getInstructorApiToken()}`);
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
    throw new Error(
      payload.message || `API request failed. HTTP ${response.status}.`,
    );
  }

  return payload;
}
