import "server-only";

import type {
    RelatedCourseApi,
    RelatedCoursesApiResponse,
} from "../types/related-courses.types";

export async function getRelatedCourses(
    slug: string
): Promise<RelatedCourseApi[]> {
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
        throw new Error(
            `Failed to fetch related courses: ${response.status}`
        );
    }

    const result: RelatedCoursesApiResponse = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
        throw new Error("Invalid related courses response.");
    }

    return result.data;
}