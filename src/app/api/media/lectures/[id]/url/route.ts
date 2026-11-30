import { NextResponse } from "next/server";
import {
  getLectureMediaUrl,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const media = await getLectureMediaUrl(id);

    return NextResponse.json({ success: true, message: null, data: media });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to refresh the video URL.";

    console.error("Lecture media URL route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
