export interface CoursePlayerApiData {
  course: {
    id: number;
    slug: string;
    title: string;
    instructor: { id: number; name: string } | null;
    sections_count: number;
    lectures_count: number;
    total_duration_seconds: number;
  };
  enrolled: boolean;
  progress_percent: number;
  completed_lectures: number;
  completed_at: string | null;
  resume_lecture_id: number | null;
  sections: Array<{
    id: number;
    title: string;
    lectures_count: number;
    completed_count: number;
    duration_seconds: number;
    lectures: Array<{
      id: number;
      title: string;
      duration_seconds: number;
      is_preview: boolean;
      video_status: string | null;
      completed: boolean;
      position_seconds: number;
      is_current: boolean;
    }>;
  }>;
  my_review: unknown | null;
  certificate: unknown | null;
}

export interface LearningLectureApiData {
  id: number;
  section: { id: number; title: string } | null;
  title: string;
  description: string | null;
  video_url: string | null;
  video_type: string | null;
  video_status: string | null;
  video_thumbnail_url: string | null;
  video_url_expires_at: string | null;
  video_name: string | null;
  duration_seconds: number;
  notes: string | null;
  has_notes_file: boolean;
  notes_file_url?: string | null;
  attachments: Array<{
    id: number | string;
    name: string;
    size?: number | string | null;
    url: string;
  }>;
  captions: unknown[];
  comments_count: number;
  watching_count: number;
  last_updated: string | null;
  position_seconds: number;
  completed: boolean;
  previous_lecture_id: number | null;
  next_lecture_id: number | null;
}

export interface LearningMediaUrl {
  url: string;
  expiresAt: string | null;
}
