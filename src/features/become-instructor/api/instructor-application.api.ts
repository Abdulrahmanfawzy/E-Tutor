import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";

import type {
  InstructorApplicationApiResponse,
  InstructorApplicationPayload,
} from "../types/instructor-application.types";

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
  errors?: unknown;
  data?: InstructorApplicationApiResponse["data"];
}

function normalizeFieldErrors(
  value: unknown,
): Record<string, string[]> | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }

  const result: Record<string, string[]> = {};

  for (const [field, messages] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (typeof messages === "string") {
      result[field] = [messages];
      continue;
    }

    if (Array.isArray(messages)) {
      const validMessages = messages.filter(
        (message): message is string => typeof message === "string",
      );

      if (validMessages.length > 0) {
        result[field] = validMessages;
      }
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

export class InstructorApplicationApiError extends Error {
  readonly requiresAuthentication: boolean;

  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);

    this.name = "InstructorApplicationApiError";
    this.requiresAuthentication = status === 401;
  }
}

export async function createInstructorApplication(
  payload: InstructorApplicationPayload,
): Promise<InstructorApplicationApiResponse> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new InstructorApplicationApiError(
      "Authentication is required to submit an instructor application.",
      401,
    );
  }

  const apiBaseUrl = process.env.API;

  if (!apiBaseUrl) {
    throw new Error("The API environment variable is not configured.");
  }

  const normalizedApiBaseUrl = apiBaseUrl.endsWith("/")
    ? apiBaseUrl
    : `${apiBaseUrl}/`;

  const endpoint = new URL(
    "api/v1/become-instructor/application",
    normalizedApiBaseUrl,
  );

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const result = (await response
    .json()
    .catch(() => null)) as ApiErrorResponse | null;

  if (!response.ok || result?.success !== true || !result.data) {
    throw new InstructorApplicationApiError(
      result?.message || `Application submission failed (${response.status}).`,
      response.status,
      normalizeFieldErrors(result?.errors),
    );
  }

  return {
    success: true,
    message: result.message || "Application submitted successfully.",
    data: result.data,
  };
}
