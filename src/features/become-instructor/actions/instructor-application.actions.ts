"use server";

import {
  createInstructorApplication,
  InstructorApplicationApiError,
} from "../api/instructor-application.api";

import type {
  InstructorApplicationActionResult,
  InstructorApplicationPayload,
} from "../types/instructor-application.types";

export async function submitInstructorApplicationAction(
  payload: InstructorApplicationPayload,
): Promise<InstructorApplicationActionResult> {
  try {
    const response = await createInstructorApplication(payload);

    return {
      success: true,
      message: response.message,
      data: response.data,
    };
  } catch (error) {
    if (error instanceof InstructorApplicationApiError) {
      return {
        success: false,
        message: error.message,
        status: error.status,
        fieldErrors: error.fieldErrors,
        requiresAuthentication: error.requiresAuthentication,
      };
    }

    console.error("[become-instructor] Application submission failed:", error);

    return {
      success: false,
      message: "Unable to submit the instructor application.",
    };
  }
}
