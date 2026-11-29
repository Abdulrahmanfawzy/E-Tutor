"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  addCourseInstructorAction,
  removeCourseInstructorAction,
  updateCourseMessagesAction,
} from "../actions/course.actions";
import { fetchCourseInstructors } from "../api/publish.api";

import type {
  ApiActionResult,
  CourseInstructor,
  CourseMessages,
  UpdateCourseMessagesRequest,
} from "../types/course-api.types";

const courseInstructorsQueryKey = (courseId: number) => [
  "course-instructors",
  courseId,
];

function unwrapActionResult<T>(result: ApiActionResult<T>): T {
  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

export function useCourseInstructors(courseId: number | null) {
  return useQuery({
    queryKey: ["course-instructors", courseId],
    enabled:
      courseId !== null && Number.isSafeInteger(courseId) && courseId > 0,
    queryFn: () => {
      if (courseId === null || courseId <= 0) {
        throw new Error("A valid course ID is required to load instructors.");
      }

      return fetchCourseInstructors(courseId);
    },
  });
}

export function useUpdateCourseMessages() {
  return useMutation({
    mutationKey: ["update-course-messages"],
    mutationFn: async ({
      courseId,
      payload,
    }: {
      courseId: number;
      payload: UpdateCourseMessagesRequest;
    }) =>
      unwrapActionResult<CourseMessages>(
        await updateCourseMessagesAction(courseId, payload),
      ),
  });
}

export function useAddCourseInstructor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["add-course-instructor"],
    mutationFn: async ({
      courseId,
      username,
    }: {
      courseId: number;
      username: string;
    }) =>
      unwrapActionResult<CourseInstructor[]>(
        await addCourseInstructorAction(courseId, { username }),
      ),
    onSuccess: (instructors, variables) => {
      queryClient.setQueryData(
        courseInstructorsQueryKey(variables.courseId),
        instructors,
      );
    },
  });
}

export function useRemoveCourseInstructor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["remove-course-instructor"],
    mutationFn: async ({
      courseId,
      coInstructorId,
    }: {
      courseId: number;
      coInstructorId: number;
    }) =>
      unwrapActionResult<CourseInstructor[]>(
        await removeCourseInstructorAction(courseId, coInstructorId),
      ),
    onSuccess: (instructors, variables) => {
      queryClient.setQueryData(
        courseInstructorsQueryKey(variables.courseId),
        instructors,
      );
    },
  });
}
