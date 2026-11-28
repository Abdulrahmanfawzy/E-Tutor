"use client";

import { CoursePreviewContent } from "./course-preview-content";
import type { CoursePreviewContent as CoursePreviewContentType } from "@/features/single-course/types/course-preview-content";

interface OverviewTabContentProps {
    content: CoursePreviewContentType;
}

export function OverviewTabContent({ content }: OverviewTabContentProps) {
    return <CoursePreviewContent content={content} />;
}