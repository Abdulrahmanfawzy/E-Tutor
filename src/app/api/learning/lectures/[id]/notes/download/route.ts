import { NextResponse } from "next/server";
import {
  downloadLearningLectureNotes,
  forwardLearningDownload,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const response = await downloadLearningLectureNotes(id);

    return forwardLearningDownload(response);
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to download the lecture notes.";

    console.error("Learning lecture notes download route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
