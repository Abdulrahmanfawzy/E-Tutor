export interface StudentDashboardStats {
    enrolled_courses: number;
    active_courses: number;
    completed_courses: number;
    course_instructors: number;
}

export interface StudentDashboardCourse {
    id: number;
    slug: string;
    title: string;
    thumbnail_url: string;
    instructor: {
        name: string;
    };
}

export interface StudentDashboardInProgressItem {
    enrollment_id: number;
    course: StudentDashboardCourse;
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

export interface StudentDashboardData {
    stats: StudentDashboardStats;
    in_progress: StudentDashboardInProgressItem[];
}

export interface StudentDashboardResponse {
    success: boolean;
    message: string | null;
    data: StudentDashboardData;
}
