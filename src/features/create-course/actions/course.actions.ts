"use server";

import { apiRequest } from "../api/api-config";

import type {
  ApiActionResult,
  CreateCourseRequest,
  CreatedCourse,
  UpdateCourseBasicRequest,
  UpdateCourseAdvancedRequest,
  CourseMediaUploadResponse,
  CourseMessages,
  CourseInstructor,
  AddCourseInstructorRequest,
  UpdateCourseMessagesRequest,
} from "../types/course-api.types";

export async function createCourseAction(
  payload: CreateCourseRequest,
): Promise<ApiActionResult<CreatedCourse>> {
  try {
    const response = await apiRequest<CreatedCourse>(
      "/api/v1/instructor/courses",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Unable to create course.",
    };
  }
}

export async function updateCourseBasicAction(
  courseId: number,
  payload: UpdateCourseBasicRequest,
): Promise<ApiActionResult<CreatedCourse>> {
  try {
    const response = await apiRequest<CreatedCourse>(
      `/api/v1/instructor/courses/${courseId}/basic`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to update course information.",
    };
  }
}

export async function updateCourseAdvancedAction(
  courseId: number,
  payload: UpdateCourseAdvancedRequest,
): Promise<ApiActionResult<CreatedCourse>> {
  try {
    const response = await apiRequest<CreatedCourse>(
      `/api/v1/instructor/courses/${courseId}/advanced`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to update advanced course information.",
    };
  }
}

async function uploadCourseMedia(
  courseId: number,
  fieldName: "thumbnail" | "trailer",
  file: File,
): Promise<ApiActionResult<CourseMediaUploadResponse>> {
  try {
    const formData = new FormData();
    formData.append(fieldName, file);

    const response = await apiRequest<CourseMediaUploadResponse>(
      `/api/v1/instructor/courses/${courseId}/${fieldName}`,
      {
        method: "POST",
        body: formData,
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : `Unable to upload course ${fieldName}.`,
    };
  }
}

export async function uploadCourseThumbnailAction(
  courseId: number,
  file: File,
): Promise<ApiActionResult<CourseMediaUploadResponse>> {
  return uploadCourseMedia(courseId, "thumbnail", file);
}

export async function uploadCourseTrailerAction(
  courseId: number,
  file: File,
): Promise<ApiActionResult<CourseMediaUploadResponse>> {
  return uploadCourseMedia(courseId, "trailer", file);
}

export async function updateCourseMessagesAction(
  courseId: number,
  payload: UpdateCourseMessagesRequest,
): Promise<ApiActionResult<CourseMessages>> {
  try {
    const response = await apiRequest<CourseMessages>(
      `/api/v1/instructor/courses/${courseId}/messages`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to save course messages.",
    };
  }
}

export async function addCourseInstructorAction(
  courseId: number,
  payload: AddCourseInstructorRequest,
): Promise<ApiActionResult<CourseInstructor[]>> {
  try {
    const response = await apiRequest<CourseInstructor[]>(
      `/api/v1/instructor/courses/${courseId}/instructors`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to add course instructor.",
    };
  }
}

export async function removeCourseInstructorAction(
  courseId: number,
  coInstructorId: number,
): Promise<ApiActionResult<CourseInstructor[]>> {
  try {
    const response = await apiRequest<CourseInstructor[]>(
      `/api/v1/instructor/courses/${courseId}/instructors/${coInstructorId}`,
      {
        method: "DELETE",
      },
    );

    return {
      success: true,
      data: response.data,
      message: response.message,
    };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to remove course instructor.",
    };
  }
}
