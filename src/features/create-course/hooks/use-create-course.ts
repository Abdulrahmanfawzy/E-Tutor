"use client";

import { useMutation } from "@tanstack/react-query";

import {
  createCourseAction,
  updateCourseBasicAction,
  updateCourseAdvancedAction,
  uploadCourseThumbnailAction,
  uploadCourseTrailerAction,
} from "../actions/course.actions";

import type {
  ApiActionResult,
  CreateCourseRequest,
  CreatedCourse,
  UpdateCourseBasicRequest,
  UpdateCourseAdvancedRequest,
  CourseMediaUploadResponse,
} from "../types/course-api.types";

function unwrapResult<T>(result: ApiActionResult<T>): T {
  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

export function useCreateCourse() {
  return useMutation({
    mutationKey: ["create-course"],
    mutationFn: async (payload: CreateCourseRequest) =>
      unwrapResult<CreatedCourse>(await createCourseAction(payload)),
  });
}

export function useUpdateCourseBasic() {
  return useMutation({
    mutationKey: ["update-course-basic"],
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId: number;
      payload: UpdateCourseBasicRequest;
    }) =>
      unwrapResult<CreatedCourse>(
        await updateCourseBasicAction(courseId, payload),
      ),
  });
}

export function useUpdateCourseAdvanced() {
  return useMutation({
    mutationKey: ["update-course-advanced"],
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId: number;
      payload: UpdateCourseAdvancedRequest;
    }) =>
      unwrapResult<CreatedCourse>(
        await updateCourseAdvancedAction(courseId, payload),
      ),
  });
}

export function useUploadCourseThumbnail() {
  return useMutation({
    mutationKey: ["upload-course-thumbnail"],
    mutationFn: async ({ courseId, file }: { courseId: number; file: File }) =>
      unwrapResult<CourseMediaUploadResponse>(
        await uploadCourseThumbnailAction(courseId, file),
      ),
  });
}

export function useUploadCourseTrailer() {
  return useMutation({
    mutationKey: ["upload-course-trailer"],
    mutationFn: async ({ courseId, file }: { courseId: number; file: File }) =>
      unwrapResult<CourseMediaUploadResponse>(
        await uploadCourseTrailerAction(courseId, file),
      ),
  });
}
