import "server-only";

import type {
    RelatedCourseApi,
    RelatedCoursesApiResponse,
} from "../types/related-courses.types";

export async function getRelatedCourses(
    slug: string
): Promise<RelatedCourseApi[]> {
    try {
        const response = await fetch(
            `${process.env.API}api/v1/courses/${encodeURIComponent(slug)}/related`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                cache: "no-store",
            }
        );

        if (!response.ok) {
            console.error(
                `Failed to fetch related courses: ${response.status}`
            );
            return [];
        }

        const result: RelatedCoursesApiResponse = await response.json();

        if (!result.success || !Array.isArray(result.data)) {
            console.error("Invalid related courses response.");
            return [];
        }

        return result.data;
    } catch (error) {
        console.error("Failed to fetch related courses:", error);
        return [];
    }
}