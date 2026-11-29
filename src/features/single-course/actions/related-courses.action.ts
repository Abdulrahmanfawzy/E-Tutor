"use server";

import { getRelatedCourses } from "../api/related-courses.api";

export async function getRelatedCoursesAction(slug: string) {
    return getRelatedCourses(slug);
}