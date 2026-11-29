import { NextResponse } from "next/server";
import {
  createLearningLectureComment,
  getLearningLectureComments,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const requestedPerPage = Number(
      new URL(request.url).searchParams.get("per_page") || 10,
    );

    if (!Number.isSafeInteger(requestedPerPage) || requestedPerPage < 1) {
      return NextResponse.json(
        { success: false, message: "per_page must be a positive integer." },
        { status: 400 },
      );
    }

    const result = await getLearningLectureComments(id, requestedPerPage);
    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to load lecture comments.";

    console.error("Learning lecture comments route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const payload = (await request.json().catch(() => null)) as
      | { body?: unknown }
      | null;
    const body = typeof payload?.body === "string" ? payload.body.trim() : "";

    if (!body) {
      return NextResponse.json(
        { success: false, message: "Comment body is required." },
        { status: 400 },
      );
    }

    const result = await createLearningLectureComment(id, body);
    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to create the comment.";

    console.error("Learning lecture comment create route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
