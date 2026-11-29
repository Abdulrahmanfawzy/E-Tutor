"use server";

import { apiRequest } from "../api/api-config";

import type { ApiActionResult } from "../types/course-api.types";

import type {
  ApiCurriculumSection,
  ApiCurriculumLecture,
  CreateSectionPayload,
  CreateLecturePayload,
  UpdateLecturePayload,
  ReorderLecturesSection,
} from "../types/curriculum-api.types";

async function executeAction<T>(
  endpoint: string,
  method: "POST" | "PUT" | "DELETE",
  body?: unknown,
): Promise<ApiActionResult<T>> {
  try {
    const response = await apiRequest<T>(endpoint, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "The operation failed.",
    };
  }
}

// SECTIONS

export async function createSectionAction(
  courseId: number,
  payload: CreateSectionPayload,
): Promise<ApiActionResult<ApiCurriculumSection>> {
  return executeAction<ApiCurriculumSection>(
    `/api/v1/instructor/courses/${courseId}/sections`,
    "POST",
    payload,
  );
}

export async function renameSectionAction(
  courseId: number,
  sectionId: number,
  payload: { title: string },
): Promise<ApiActionResult<ApiCurriculumSection>> {
  return executeAction<ApiCurriculumSection>(
    `/api/v1/instructor/courses/${courseId}/sections/${sectionId}`,
    "PUT",
    payload,
  );
}

export async function deleteSectionAction(
  courseId: number,
  sectionId: number,
): Promise<ApiActionResult<null>> {
  return executeAction<null>(
    `/api/v1/instructor/courses/${courseId}/sections/${sectionId}`,
    "DELETE",
  );
}

export async function reorderSectionsAction(
  courseId: number,
  ids: number[],
): Promise<ApiActionResult<ApiCurriculumSection[]>> {
  return executeAction<ApiCurriculumSection[]>(
    `/api/v1/instructor/courses/${courseId}/sections/reorder`,
    "PUT",
    { ids },
  );
}

// LECTURES

export async function createLectureAction(
  courseId: number,
  sectionId: number,
  payload: CreateLecturePayload,
): Promise<ApiActionResult<ApiCurriculumLecture>> {
  return executeAction<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/sections/${sectionId}/lectures`,
    "PUT",
    payload,
  );
}

export async function updateLectureAction(
  courseId: number,
  lectureId: number,
  payload: UpdateLecturePayload,
): Promise<ApiActionResult<ApiCurriculumLecture>> {
  return executeAction<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}`,
    "PUT",
    payload,
  );
}

export async function deleteLectureAction(
  courseId: number,
  lectureId: number,
): Promise<ApiActionResult<null>> {
  return executeAction<null>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}`,
    "DELETE",
  );
}

export async function reorderLecturesAction(
  courseId: number,
  sections: ReorderLecturesSection[],
): Promise<ApiActionResult<ApiCurriculumSection[]>> {
  return executeAction<ApiCurriculumSection[]>(
    `/api/v1/instructor/courses/${courseId}/lectures/reorder`,
    "PUT",
    { sections },
  );
}

// VIDEO

export async function deleteLectureVideoAction(
  courseId: number,
  lectureId: number,
): Promise<ApiActionResult<ApiCurriculumLecture>> {
  return executeAction<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}/video`,
    "DELETE",
  );
}

// ATTACHMENTS

export async function deleteLectureAttachmentAction(
  courseId: number,
  lectureId: number,
  attachmentId: number,
): Promise<ApiActionResult<ApiCurriculumLecture>> {
  return executeAction<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}/attachments/${attachmentId}`,
    "DELETE",
  );
}

// CAPTIONS

export async function deleteLectureCaptionsAction(
  courseId: number,
  lectureId: number,
): Promise<ApiActionResult<ApiCurriculumLecture>> {
  return executeAction<ApiCurriculumLecture>(
    `/api/v1/instructor/courses/${courseId}/lectures/${lectureId}/captions`,
    "DELETE",
  );
}
