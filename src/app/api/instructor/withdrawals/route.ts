
import { NextRequest, NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";

export async function POST(request: NextRequest) {
  try {
    const accessToken = await getAccessToken();

    if (!accessToken) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const response = await fetch(
      `${process.env.API}api/v1/instructor/withdrawals`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("Request withdrawal error:", error);

    return NextResponse.json(
      { message: "Failed to request withdrawal" },
      { status: 500 }
    );
  }
}


export async function GET(request: NextRequest) {
  try {
    const token = await getAccessToken();
    const query = request.nextUrl.searchParams.toString();

    const response = await fetch(
      `${process.env.API}api/v1/instructor/withdrawals?${query}`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to retrieve withdrawals." },
      { status: 500 }
    );
  }
}
