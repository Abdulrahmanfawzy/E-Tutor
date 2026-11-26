import { getCourseInstructors } from "@/features/create-course/api/course.api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{
    courseId: string;
  }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { courseId } = await context.params;
    const courseIdNumber = Number(courseId);

    if (!Number.isSafeInteger(courseIdNumber) || courseIdNumber <= 0) {
      return Response.json(
        {
          success: false,
          message: "Invalid course ID.",
          data: null,
        },
        { status: 400 },
      );
    }

    const response = await getCourseInstructors(courseIdNumber);

    return Response.json(response);
  } catch (error) {
    return Response.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load course instructors.",
        data: null,
      },
      { status: 502 },
    );
  }
}
