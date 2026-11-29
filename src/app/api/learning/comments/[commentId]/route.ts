import { NextResponse } from "next/server";
import {
  deleteLearningComment,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ commentId: string }> },
) {
  try {
    const { commentId } = await params;
    const result = await deleteLearningComment(commentId);

    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to delete the comment.";

    console.error("Learning comment delete route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
