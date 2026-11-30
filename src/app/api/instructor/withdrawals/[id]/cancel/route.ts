import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { NextRequest, NextResponse } from "next/server";


export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAccessToken();
    const { id } = await params;

    const response = await fetch(
      `${process.env.API}api/v1/instructor/withdrawals/${id}/cancel`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to cancel withdrawal.",
      },
      { status: 500 }
    );
  }
}