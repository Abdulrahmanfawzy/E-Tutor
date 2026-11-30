import { NextResponse } from "next/server";
import {
  downloadLearningLectureAttachment,
  forwardLearningDownload,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; attachmentId: string }> },
) {
  try {
    const { id, attachmentId } = await params;
    const response = await downloadLearningLectureAttachment(id, attachmentId);

    return forwardLearningDownload(response);
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to download the attachment.";

    console.error("Learning lecture attachment download route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
