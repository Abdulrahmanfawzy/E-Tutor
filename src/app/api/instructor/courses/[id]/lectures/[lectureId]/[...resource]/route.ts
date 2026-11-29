import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { getApiBaseUrl } from "@/features/create-course/api/api-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_RESOURCES = new Set([
  "video",
  "attachments",
  "captions",
  "notes",
]);

interface RouteContext {
  params: Promise<{
    id: string;
    lectureId: string;
    resource: string[];
  }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id, lectureId, resource } = await context.params;

    const courseIdNumber = Number(id);
    const lectureIdNumber = Number(lectureId);

    if (
      !Number.isSafeInteger(courseIdNumber) ||
      courseIdNumber <= 0 ||
      !Number.isSafeInteger(lectureIdNumber) ||
      lectureIdNumber <= 0
    ) {
      return Response.json(
        {
          success: false,
          message: "Invalid course or lecture ID.",
          data: null,
        },
        { status: 400 },
      );
    }

    if (resource.length !== 1 || !ALLOWED_RESOURCES.has(resource[0])) {
      return Response.json(
        {
          success: false,
          message: "Unsupported upload endpoint.",
          data: null,
        },
        { status: 400 },
      );
    }

    const contentType = request.headers.get("content-type");

    if (!contentType?.includes("multipart/form-data")) {
      return Response.json(
        {
          success: false,
          message: "Multipart form data is required.",
          data: null,
        },
        { status: 400 },
      );
    }

    if (!request.body) {
      return Response.json(
        {
          success: false,
          message: "Upload body is missing.",
          data: null,
        },
        { status: 400 },
      );
    }

    const accessToken = await getAccessToken();

    if (!accessToken) {
      return Response.json(
        {
          success: false,
          message: "You must be authenticated to upload lecture resources.",
          data: null,
        },
        { status: 401 },
      );
    }

    const endpoint =
      `/api/v1/instructor/courses/${courseIdNumber}` +
      `/lectures/${lectureIdNumber}/${resource[0]}`;

    const headers = new Headers();

    headers.set("Accept", "application/json");
    headers.set("Authorization", `Bearer ${accessToken}`);

    // Preserve the original multipart boundary from the incoming request.
    headers.set("Content-Type", contentType);

    const contentLength = request.headers.get("content-length");

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    const upstreamResponse = await fetch(`${getApiBaseUrl()}${endpoint}`, {
      method: "POST",
      headers,
      body: request.body,
      duplex: "half",
      cache: "no-store",
    } as RequestInit & { duplex: "half" });

    const responseHeaders = new Headers();
    const upstreamContentType = upstreamResponse.headers.get("content-type");

    if (upstreamContentType) {
      responseHeaders.set("Content-Type", upstreamContentType);
    }

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    return Response.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Upload failed.",
        data: null,
      },
      { status: 500 },
    );
  }
}
