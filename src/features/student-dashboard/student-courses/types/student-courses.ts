
export interface StudentCoursesResponse {
  success: boolean;
  message: string;
  data: {
    data: StudentEnrollment[];
    links: {
      first: string;
      last: string;
      prev: string | null;
      next: string | null;
    };
    meta: {
      current_page: number;
      from: number | null;
      last_page: number;
      per_page: number;
      to: number | null;
      total: number;
    };
  };
}

export interface StudentEnrollment {
  enrollment_id: number;
  course: {
    id: number;
    slug: string;
    title: string;
    subtitle: string;
    thumbnail_url: string;
    instructor: {
      id: number;
      name: string;
      username: string;
      headline: string;
      avatar_url: string;
    };
  };
  progress_percent: number;
  completed: boolean;
  completed_at: string | null;
  current_lecture: {
    id: number;
    title: string;
  } | null;
  source: string;
  enrolled_at: string;
  last_accessed_at: string | null;
}
