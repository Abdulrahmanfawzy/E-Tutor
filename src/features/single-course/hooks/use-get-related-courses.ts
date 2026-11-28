"use client";

import { useQuery } from "@tanstack/react-query";

import { getRelatedCoursesAction } from "../actions/related-courses.action";

export default function useGetRelatedCourses(slug: string) {
    return useQuery({
        queryKey: ["related-courses", slug],
        queryFn: () => getRelatedCoursesAction(slug),
        enabled: Boolean(slug),
    });
}