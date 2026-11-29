import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";

export async function GET(request: NextRequest) {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ message: "You are not signed in." }, { status: 401 });
  }

  const period = request.nextUrl.searchParams.get("period") || "month";

  const response = await fetch(
    `${process.env.API}api/v1/instructor/dashboard/revenue?period=${period}`,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }

    const response = await fetch(
      `${process.env.API}api/v1/instructor/dashboard/revenue?period=${period}`,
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

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Dashboard revenue error:", error);

    return NextResponse.json(
      { message: "Failed to fetch dashboard revenue" },
      { status: 500 }
    );
  }
}
>>>>>>> 3fd28925dde0e1b2ba1d686c8f50104ebba57a13
