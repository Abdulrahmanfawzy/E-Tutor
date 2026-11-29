import { NextResponse } from "next/server";
import {
  createLearningCommentReply,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ commentId: string }> },
) {
  try {
    const { commentId } = await params;
    const payload = (await request.json().catch(() => null)) as
      | { body?: unknown }
      | null;
    const body = typeof payload?.body === "string" ? payload.body.trim() : "";

    if (!body) {
      return NextResponse.json(
        { success: false, message: "Reply body is required." },
        { status: 400 },
      );
    }

    const result = await createLearningCommentReply(commentId, body);
    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to create the reply.";

    console.error("Learning comment reply route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
