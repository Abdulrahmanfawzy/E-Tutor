import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { connection, NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  await connection();

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const unread = request.nextUrl.searchParams.get("unread");
    const params = new URLSearchParams();

    if (unread !== null) {
      params.set("unread", unread);
    }

    const query = params.size > 0 ? `?${params.toString()}` : "";
    const response = await fetch(
      `${process.env.API}api/v1/notifications${query}`,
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
    console.error("Notifications route error:", error);
    return NextResponse.json(
      { message: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}
