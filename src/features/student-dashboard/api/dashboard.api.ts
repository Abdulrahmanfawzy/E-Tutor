import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import type { StudentDashboardResponse } from "../types/student-dashboard.types";

/** stats tiles and in-progress courses for the signed-in student. */
export async function getStudentDashboard(): Promise<StudentDashboardResponse> {
    const accessToken = await getAccessToken();

    if (!accessToken) {
        throw new Error("You are not signed in.");
    }

    const response = await fetch(
        `${process.env.API}api/v1/student/dashboard`,
        {
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            cache: "no-store",
        },
    );

    const payload: StudentDashboardResponse = await response.json();

    if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Failed to fetch student dashboard.");
    }

    return payload;
}
