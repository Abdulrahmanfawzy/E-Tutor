import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { connection, NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const period = request.nextUrl.searchParams.get("period") || "month";
    const params = new URLSearchParams({ period });

    const response = await fetch(
      `${process.env.API}api/v1/instructor/dashboard/revenue?${params.toString()}`,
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
    console.error("Dashboard revenue error:", error);
    return NextResponse.json(
      { message: "Failed to fetch dashboard revenue" },
      { status: 500 }
    );
  }
}
