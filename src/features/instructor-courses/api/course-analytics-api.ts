import { NextRequest, NextResponse } from "next/server";
import type { CourseAnalyticsResponse } from "@/features/instructor-courses/types/course-analytics";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";


type Context = {
  params: Promise<{ id: string }>;
};

export async function getCourseAnalytics(
  request: NextRequest,
  { params }: Context
) {
  const { id } = await params;

  const period = request.nextUrl.searchParams.get("period") || "month";

  try {
      const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }
    const response = await fetch(
      `${process.env.API}api/v1/instructor/courses/${id}/analytics?period=${period}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const data: CourseAnalyticsResponse = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Course analytics route error:", error);

    return NextResponse.json(
      { message: "Failed to fetch course analytics" },
      { status: 500 }
    );
  }
}