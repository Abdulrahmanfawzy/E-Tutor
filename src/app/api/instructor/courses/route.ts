import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { connection, NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const params = new URLSearchParams();
    const search = request.nextUrl.searchParams.get("search");
    const page = request.nextUrl.searchParams.get("page") || "1";
    const perPage = request.nextUrl.searchParams.get("per_page") || "12";

    if (search) params.set("search", search);
    params.set("page", page);
    params.set("per_page", perPage);

    const response = await fetch(
      `${process.env.API}api/v1/instructor/courses?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Instructor courses route error:", error);
    return NextResponse.json(
      { message: "Failed to fetch courses" },
      { status: 500 }
    );
  }
}


type Context = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  request: NextRequest,
  { params }: Context
) {
  const { id } = await params;

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const response = await fetch(
      `${process.env.API}api/v1/instructor/courses/${id}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Delete course error:", error);

    return NextResponse.json(
      { message: "Failed to delete course" },
      { status: 500 }
    );
  }
}
