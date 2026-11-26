export interface LectureVideo {
  name: string;
  url: string;
  duration_seconds: number;
}

export interface LectureAttachment {
  id: number;
  title: string;
  file_url: string;
  mime_type: string;
  size: number;
  created_at: string;
}

export interface LectureCaption {
  id: number;
  language: string;
  file_url: string;
  created_at: string;
}

export interface ApiCurriculumLecture {
  id: number;
  section_id: number;
  title: string;
  sort: number;

  video: LectureVideo | null;
  duration_seconds: number | null;

  description: string | null;
  notes: string | null;
  notes_file_url: string | null;

  is_preview: boolean;

  attachments: LectureAttachment[];
  captions: LectureCaption[];

  updated_at: string;
}

export interface ApiCurriculumSection {
  id: number;
  course_id: number;
  title: string;
  sort: number;
  lectures: ApiCurriculumLecture[];
}

export interface CreateSectionPayload {
  title: string;
}

export interface CreateLecturePayload {
  title: string;
  description?: string;
  is_preview?: boolean;
}

export interface UpdateLecturePayload {
  title?: string;
  description?: string;
  is_preview?: boolean;
  section_id?: number;
}

export interface ReorderLecturesSection {
  id: number;
  lecture_ids: number[];
}

export interface UpdateLectureNotesPayload {
  notes?: string;
  notes_file?: File;
  remove_notes_file?: boolean;
}
