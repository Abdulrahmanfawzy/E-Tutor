export interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

export interface ApiActionSuccess<T> {
  success: true;
  data: T;
  message: string | null;
}

export interface ApiActionFailure {
  success: false;
  error: string;
}

export type ApiActionResult<T> = ApiActionSuccess<T> | ApiActionFailure;


interface CourseSubcategory {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  color: string | null;
  parent_id: number | null;
  courses_count: number;
}

interface CourseCategory extends CourseSubcategory {
  children: CourseSubcategory[];
}

export interface CreateCourseRequest {
  title: string;
  subtitle: string;
  category_id: number;
  subcategory_id: number;
  topic: string;
  language: string;
  subtitle_language?: string;
  level: "beginner" | "intermediate" | "expert" | "all";
  duration_value: number;
  duration_unit: "hour" | "day" | "week" | "month";
}

export interface CreatedCourse {
  id: number;
  slug: string;
  status: "draft" | string;
  title: string;
  thumbnail_url?: string | null;
  trailer_url?: string | null;
}

export type CourseLevel = "beginner" | "intermediate" | "expert" | "all";
export type CourseDurationUnit = "hour" | "day" | "week" | "month";

export interface UpdateCourseBasicRequest {
  title?: string;
  subtitle?: string;
  category_id?: number;
  subcategory_id?: number;
  topic?: string;
  language?: string;
  subtitle_language?: string;
  level?: CourseLevel;
  duration_value?: number;
  duration_unit?: CourseDurationUnit;
}

export interface UpdateCourseAdvancedRequest {
  description?: string;
  outcomes?: {
    learn?: string[];
    audience?: string[];
    requirement?: string[];
  };
}

export interface CourseMediaUploadResponse {
  thumbnail_url?: string;
  trailer_url?: string;
  processing_status?: "ready" | string;
}

export interface UpdateCourseMessagesRequest {
  welcome_message?: string;
  congratulation_message?: string;
}

export interface CourseMessages {
  id: number;
  welcome_message: string;
  congratulation_message: string;
}

export interface CourseInstructor {
  id: number;
  name: string;
  username: string;
  headline: string | null;
  avatar_url: string | null;
  role: string;
}

export interface AddCourseInstructorRequest {
  username: string;
}

export interface CourseReviewSubmission {
  id: number;
  status: "in_review";
  submitted_at: string;
}
