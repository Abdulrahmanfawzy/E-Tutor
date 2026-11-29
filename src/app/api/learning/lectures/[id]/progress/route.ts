import { NextResponse } from "next/server";
import {
  LearningApiError,
  updateLearningLectureProgress,
} from "@/features/watch-course/api/course-player-api";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = (await request.json().catch(() => null)) as {
      position_seconds?: unknown;
    } | null;
    const positionSeconds = body?.position_seconds;

    if (
      typeof positionSeconds !== "number" ||
      !Number.isFinite(positionSeconds) ||
      positionSeconds < 0
    ) {
      return NextResponse.json(
        { success: false, message: "position_seconds must be a non-negative number." },
        { status: 400 },
      );
    }

    const result = await updateLearningLectureProgress(id, positionSeconds);
    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to save lecture progress.";

    console.error("Learning lecture progress route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
