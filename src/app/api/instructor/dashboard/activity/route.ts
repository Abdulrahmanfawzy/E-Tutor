import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";

export async function GET(request: NextRequest) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ message: "You are not signed in." }, { status: 401 });
  }

  const filter = request.nextUrl.searchParams.get("filter") || "week";
   const limit = request.nextUrl.searchParams.get("limit") || "4";
  const response = await fetch(
    `${process.env.API}api/v1/instructor/dashboard/activity?filter=${filter}&limit=${limit}`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }

    const response = await fetch(
      `${process.env.API}api/v1/instructor/dashboard/activity?filter=${filter}&limit=${limit}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

<<<<<<< HEAD
  return NextResponse.json(data, { status: response.status });
}
=======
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
>>>>>>> 3fd28925dde0e1b2ba1d686c8f50104ebba57a13
