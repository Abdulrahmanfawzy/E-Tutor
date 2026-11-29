import { NextResponse } from "next/server";
import {
  getLearningLecture,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const lecture = await getLearningLecture(id);

    return NextResponse.json({ success: true, message: null, data: lecture });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to load the lecture.";

    console.error("Learning lecture route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
