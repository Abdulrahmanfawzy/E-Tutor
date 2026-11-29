import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";

export async function GET(request: NextRequest) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ message: "You are not signed in." }, { status: 401 });
  }

  const period =
    request.nextUrl.searchParams.get("period") || "year";

  const response = await fetch(
    `${process.env.API}api/v1/instructor/dashboard/rating?period=${period}`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }

    const response = await fetch(
      `${process.env.API}api/v1/instructor/dashboard/rating?period=${period}`,
      {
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
    console.error("Dashboard rating error:", error);

    return NextResponse.json(
      { message: "Failed to fetch dashboard rating" },
      { status: 500 }
    );
  }
}