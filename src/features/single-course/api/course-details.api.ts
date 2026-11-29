
import "server-only";

import { cache } from "react";
import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { CourseDetailsApiData, CourseDetailsApiResponse } from "../types/course-details.types";



export const getCourseBySlug = cache(
    async (slug: string): Promise<CourseDetailsApiData | null> => {
        try {
            // Send the viewer token so `viewer.is_enrolled` is accurate.
            const accessToken = await getAccessToken();
            const headers: Record<string, string> = {
                Accept: "application/json",
            };

            if (accessToken) {
                headers.Authorization = `Bearer ${accessToken}`;
            }

            const response = await fetch(
                `${process.env.API}api/v1/courses/${encodeURIComponent(slug)}`,
                {
                    method: "GET",
                    headers,
                    cache: "no-store",
                }
            );

            if (response.status === 404) {
                return null;
            }

            if (!response.ok) {
                console.error(
                    `Failed to fetch course details: ${response.status}`
                );
                return null;
            }

            const result: CourseDetailsApiResponse = await response.json();

            if (!result.success || !result.data) {
                console.error("Invalid course details response.");
                return null;
            }

            return result.data;
        } catch (error) {
            console.error("Failed to fetch course details:", error);
            return null;
        }
    }
);
