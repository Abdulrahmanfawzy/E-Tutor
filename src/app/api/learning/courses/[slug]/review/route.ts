import { NextResponse } from "next/server";
import {
  createLearningCourseReview,
  deleteLearningCourseReview,
  getLearningCourseReview,
  LearningApiError,
} from "@/features/watch-course/api/course-player-api";

type ReviewRouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: ReviewRouteContext) {
  try {
    const { slug } = await params;
    const review = await getLearningCourseReview(slug);

    return NextResponse.json({ success: true, message: null, data: review ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to load your course review.";

    console.error("Learning course review route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function POST(request: Request, { params }: ReviewRouteContext) {
  try {
    const { slug } = await params;
    const payload = (await request.json().catch(() => null)) as
      | { rating?: unknown; comment?: unknown }
      | null;
    const rating = Number(payload?.rating);
    const comment = typeof payload?.comment === "string" ? payload.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !comment) {
      return NextResponse.json(
        { success: false, message: "A rating from 1 to 5 and a comment are required." },
        { status: 400 },
      );
    }

    const review = await createLearningCourseReview(slug, rating, comment);
    return NextResponse.json({ success: true, message: null, data: review ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to save your course review.";

    console.error("Learning course review create route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function DELETE(_request: Request, { params }: ReviewRouteContext) {
  try {
    const { slug } = await params;
    const result = await deleteLearningCourseReview(slug);

    return NextResponse.json({ success: true, message: null, data: result ?? null });
  } catch (error) {
    const status = error instanceof LearningApiError ? error.status : 500;
    const message =
      error instanceof Error ? error.message : "Failed to delete your course review.";

    console.error("Learning course review delete route error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}
