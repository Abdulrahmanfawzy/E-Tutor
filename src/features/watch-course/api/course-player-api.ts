import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type {
  CoursePlayerApiData,
  LearningLectureApiData,
  LearningMediaUrl,
} from "../types/api-types";

export class LearningApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "LearningApiError";
  }
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string | null;
  data?: T;
}

interface LearningRequestOptions {
  method?: "GET" | "PUT" | "POST" | "DELETE";
  body?: unknown;
}

async function requestLearningApi<T>(
  path: string,
  { method = "GET", body }: LearningRequestOptions = {},
): Promise<T> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new LearningApiError("Please sign in to watch this course.", 401);
  }

  const apiBaseUrl = process.env.API;
  if (!apiBaseUrl) {
    throw new LearningApiError("The API environment variable is not configured.", 500);
  }

  const normalizedBaseUrl = apiBaseUrl.endsWith("/")
    ? apiBaseUrl
    : `${apiBaseUrl}/`;
  const response = await fetch(new URL(path, normalizedBaseUrl), {
    method,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || payload?.success === false || (!payload && method === "GET")) {
    throw new LearningApiError(
      payload?.message || `Learning request failed (${response.status}).`,
      response.ok ? 502 : response.status || 502,
    );
  }

  if (!payload) return undefined as T;
  return ("data" in payload ? payload.data : payload) as T;
}

async function requestLearningDownload(path: string): Promise<Response> {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new LearningApiError("Please sign in to watch this course.", 401);
  }

  const apiBaseUrl = process.env.API;
  if (!apiBaseUrl) {
    throw new LearningApiError("The API environment variable is not configured.", 500);
  }

  const normalizedBaseUrl = apiBaseUrl.endsWith("/")
    ? apiBaseUrl
    : `${apiBaseUrl}/`;
  const response = await fetch(new URL(path, normalizedBaseUrl), {
    headers: {
      Accept: "*/*",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (!response.ok || contentType.includes("application/json")) {
    const payload = (await response.clone().json().catch(() => null)) as
      | ApiEnvelope<unknown>
      | null;

    if (!response.ok || payload?.success === false) {
      throw new LearningApiError(
        payload?.message || `Learning download failed (${response.status}).`,
        response.ok ? 502 : response.status || 502,
      );
    }
  }

  return response;
}

export function forwardLearningDownload(response: Response): Response {
  const headers = new Headers();

  for (const name of [
    "cache-control",
    "content-disposition",
    "content-type",
    "etag",
    "last-modified",
  ]) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function downloadLearningLectureAttachment(
  lectureId: string | number,
  attachmentId: string | number,
): Promise<Response> {
  return requestLearningDownload(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}` +
      `/attachments/${encodeURIComponent(String(attachmentId))}/download`,
  );
}

export function downloadLearningLectureNotes(
  lectureId: string | number,
): Promise<Response> {
  return requestLearningDownload(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}/notes/download`,
  );
}

export function getCoursePlayer(courseSlug: string): Promise<CoursePlayerApiData> {
  return requestLearningApi<CoursePlayerApiData>(
    `api/v1/learning/courses/${encodeURIComponent(courseSlug)}`,
  );
}

export function getLearningLecture(
  lectureId: string | number,
): Promise<LearningLectureApiData> {
  return requestLearningApi<LearningLectureApiData>(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}`,
  );
}

export function updateLearningLectureProgress(
  lectureId: string | number,
  positionSeconds: number,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}/progress`,
    {
      method: "PUT",
      body: { position_seconds: Math.max(0, Math.floor(positionSeconds)) },
    },
  );
}

export function completeLearningLecture(
  lectureId: string | number,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}/complete`,
    { method: "POST" },
  );
}

export function getLearningLectureComments(
  lectureId: string | number,
  perPage = 10,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}` +
      `/comments?per_page=${encodeURIComponent(String(perPage))}`,
  );
}

export function createLearningLectureComment(
  lectureId: string | number,
  body: string,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/lectures/${encodeURIComponent(String(lectureId))}/comments`,
    { method: "POST", body: { body } },
  );
}

export function createLearningCommentReply(
  commentId: string | number,
  body: string,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/comments/${encodeURIComponent(String(commentId))}/replies`,
    { method: "POST", body: { body } },
  );
}

export function deleteLearningComment(
  commentId: string | number,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/comments/${encodeURIComponent(String(commentId))}`,
    { method: "DELETE" },
  );
}

export function getLearningCourseReview(courseSlug: string): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/courses/${encodeURIComponent(courseSlug)}/review`,
  );
}

export function createLearningCourseReview(
  courseSlug: string,
  rating: number,
  comment: string,
): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/courses/${encodeURIComponent(courseSlug)}/review`,
    { method: "POST", body: { rating, comment } },
  );
}

export function deleteLearningCourseReview(courseSlug: string): Promise<unknown> {
  return requestLearningApi(
    `api/v1/learning/courses/${encodeURIComponent(courseSlug)}/review`,
    { method: "DELETE" },
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function firstString(
  record: Record<string, unknown>,
  keys: string[],
): string | null {
  for (const key of keys) {
    if (typeof record[key] === "string" && record[key]) {
      return record[key] as string;
    }
  }
  return null;
}

export async function getLectureMediaUrl(
  lectureId: string | number,
): Promise<LearningMediaUrl> {
  const data = await requestLearningApi<unknown>(
    `api/v1/media/lectures/${encodeURIComponent(String(lectureId))}/url`,
  );

  const record = isRecord(data) ? data : {};
  const nestedData = isRecord(record.data) ? record.data : {};
  const url =
    (typeof data === "string" ? data : null) ||
    firstString(record, [
      "url",
      "video_url",
      "signed_url",
      "stream_url",
      "playback_url",
    ]) ||
    firstString(nestedData, [
      "url",
      "video_url",
      "signed_url",
      "stream_url",
      "playback_url",
    ]);

  if (!url) {
    throw new LearningApiError("The media endpoint did not return a video URL.", 502);
  }

  return {
    url,
    expiresAt:
      firstString(record, [
        "expires_at",
        "expiresAt",
        "video_url_expires_at",
      ]) ||
      firstString(nestedData, [
        "expires_at",
        "expiresAt",
        "video_url_expires_at",
      ]),
  };
}
