import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { connection, NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const params = new URLSearchParams({
      filter: request.nextUrl.searchParams.get("filter") || "week",
      limit: request.nextUrl.searchParams.get("limit") || "4",
    });

    const response = await fetch(
      `${process.env.API}api/v1/instructor/dashboard/activity?${params.toString()}`,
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
    console.error("Dashboard activity error:", error);
    return NextResponse.json(
      { message: "Failed to fetch dashboard activity" },
      { status: 500 }
    );
  }
}
