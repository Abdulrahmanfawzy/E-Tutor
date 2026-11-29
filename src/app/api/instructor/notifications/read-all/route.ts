import { NextResponse } from "next/server";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";

export async function PATCH() {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return NextResponse.json({ message: "You are not signed in." }, { status: 401 });
  }

  const response = await fetch(
    `${process.env.API}api/v1/notifications/read-all`,
    {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );

  const data = await response.json();

  return NextResponse.json(data, { status: response.status });
}
