import { connection, NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type { EarningPeriod } from "@/features/instructor-earning/types/earning.types";

const allowedPeriods: EarningPeriod[] = ["week", "month", "year"];

export async function GET(request: NextRequest) {
  await connection();

  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const period = request.nextUrl.searchParams.get("period") || "month";

    if (!allowedPeriods.includes(period as EarningPeriod)) {
      return NextResponse.json(
        { message: "Invalid period" },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${process.env.API}api/v1/instructor/earnings/statistics?period=${period}`,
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
    console.error("Earnings statistics API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch earnings statistics" },
      { status: 500 }
    );
  }
}