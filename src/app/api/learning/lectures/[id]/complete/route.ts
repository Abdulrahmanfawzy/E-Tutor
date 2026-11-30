import { NextResponse } from "next/server";
import {
  completeLearningLecture,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const result = await completeLearningLecture(id);

    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to complete the lecture.";

    console.error("Learning lecture completion route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
