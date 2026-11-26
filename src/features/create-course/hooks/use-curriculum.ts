"use client";

import { useCallback, useEffect, useMemo } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createSectionAction,
  renameSectionAction,
  deleteSectionAction,
  reorderSectionsAction,
  createLectureAction,
  updateLectureAction,
  deleteLectureAction,
  reorderLecturesAction,
  deleteLectureVideoAction,
  deleteLectureAttachmentAction,
  deleteLectureCaptionsAction,
} from "../actions/curriculum.actions";

import type { ApiActionResult, ApiResponse } from "../types/course-api.types";

import type {
  ApiCurriculumSection,
  ApiCurriculumLecture,
  CreateLecturePayload,
  UpdateLecturePayload,
  ReorderLecturesSection,
} from "../types/curriculum-api.types";

function unwrapResult<T>(result: ApiActionResult<T>): T {
  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}

async function uploadLectureResource(
  courseId: number,
  lectureId: number,
  resource: "video" | "attachments" | "captions" | "notes",
  formData: FormData,
): Promise<ApiCurriculumLecture> {
  const response = await fetch(
    `/api/instructor/courses/${courseId}/lectures/${lectureId}/${resource}`,
    {
      method: "POST",
      body: formData,
    },
  );

  let payload: ApiResponse<ApiCurriculumLecture>;

  try {
    payload = (await response.json()) as ApiResponse<ApiCurriculumLecture>;
  } catch {
    throw new Error("Invalid upload response.");
  }

  if (!response.ok || !payload.success) {
    throw new Error(payload.message || "Unable to upload lecture content.");
  }

  return payload.data;
}

interface UploadVideoVariables {
  lectureId: number;
  file: File;
  durationSeconds: number;
}

interface AttachFileVariables {
  lectureId: number;
  file: File;
}

interface AddCaptionVariables {
  lectureId: number;
  file: File;
  language: string;
}

interface SaveNotesVariables {
  lectureId: number;
  notes: string;
  file?: File;
  removeFile?: boolean;
}

interface UpdateLectureVariables {
  lectureId: number;
  payload: UpdateLecturePayload;
}

interface RenameSectionVariables {
  sectionId: number;
  title: string;
}

interface CreateLectureVariables {
  sectionId: number;
  payload: CreateLecturePayload;
}

interface ReorderLectureVariables {
  sections: ReorderLecturesSection[];
}

export function useCurriculum(
  courseId: number,
  initialCurriculum: ApiCurriculumSection[],
) {
  const queryClient = useQueryClient();

  const queryKey = useMemo(
    () => ["create-course", courseId, "curriculum"] as const,
    [courseId],
  );

  const query = useQuery({
    queryKey,
    queryFn: async () => initialCurriculum,
    initialData: initialCurriculum,
    staleTime: Infinity,
  });

  useEffect(() => {
    queryClient.setQueryData(queryKey, initialCurriculum);
  }, [queryClient, queryKey, initialCurriculum]);

  const replaceLecture = useCallback(
    (lecture: ApiCurriculumLecture) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(queryKey, (current) => {
        if (!current) return current;

        const withoutLecture = current.map((section) => ({
          ...section,
          lectures: section.lectures.filter((item) => item.id !== lecture.id),
        }));

        return withoutLecture.map((section) =>
          section.id === lecture.section_id
            ? {
                ...section,
                lectures: [...section.lectures, lecture].sort(
                  (a, b) => a.sort - b.sort,
                ),
              }
            : section,
        );
      });
    },
    [queryClient, queryKey],
  );

 
  // Section mutations

  const createSection = useMutation({
    mutationFn: async (title: string) => {
      const result = await createSectionAction(courseId, { title });

      return unwrapResult(result);
    },

    onSuccess: (section) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(
        queryKey,
        (current = []) => [...current, section],
      );
    },
  });

  const renameSection = useMutation({
    mutationFn: async ({ sectionId, title }: RenameSectionVariables) => {
      const result = await renameSectionAction(courseId, sectionId, { title });

      return unwrapResult(result);
    },

    onSuccess: (updatedSection) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(
        queryKey,
        (current = []) =>
          current.map((section) =>
            section.id === updatedSection.id
              ? {
                  ...section,
                  title: updatedSection.title,
                  sort: updatedSection.sort,
                }
              : section,
          ),
      );
    },
  });

  const deleteSection = useMutation({
    mutationFn: async (sectionId: number) => {
      const result = await deleteSectionAction(courseId, sectionId);

      return unwrapResult(result);
    },

    onSuccess: (_, sectionId) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(
        queryKey,
        (current = []) => current.filter((section) => section.id !== sectionId),
      );
    },
  });

  const reorderSections = useMutation({
    mutationFn: async (ids: number[]) => {
      const result = await reorderSectionsAction(courseId, ids);

      return unwrapResult(result);
    },

    onSuccess: (updatedSections) => {
      queryClient.setQueryData(queryKey, updatedSections);
    },
  });

  // Lecture mutations
 
  const createLecture = useMutation({
    mutationFn: async ({ sectionId, payload }: CreateLectureVariables) => {
      const result = await createLectureAction(courseId, sectionId, payload);

      return unwrapResult(result);
    },

    onSuccess: (lecture) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(
        queryKey,
        (current = []) =>
          current.map((section) =>
            section.id === lecture.section_id
              ? {
                  ...section,
                  lectures: [...section.lectures, lecture].sort(
                    (a, b) => a.sort - b.sort,
                  ),
                }
              : section,
          ),
      );
    },
  });

  const updateLecture = useMutation({
    mutationFn: async ({ lectureId, payload }: UpdateLectureVariables) => {
      const result = await updateLectureAction(courseId, lectureId, payload);

      return unwrapResult(result);
    },

    onSuccess: replaceLecture,
  });

  const deleteLecture = useMutation({
    mutationFn: async (lectureId: number) => {
      const result = await deleteLectureAction(courseId, lectureId);

      return unwrapResult(result);
    },

    onSuccess: (_, lectureId) => {
      queryClient.setQueryData<ApiCurriculumSection[]>(
        queryKey,
        (current = []) =>
          current.map((section) => ({
            ...section,
            lectures: section.lectures.filter(
              (lecture) => lecture.id !== lectureId,
            ),
          })),
      );
    },
  });

  const reorderLectures = useMutation({
    mutationFn: async ({ sections }: ReorderLectureVariables) => {
      const result = await reorderLecturesAction(courseId, sections);

      return unwrapResult(result);
    },

    onSuccess: (updatedSections) => {
      queryClient.setQueryData(queryKey, updatedSections);
    },
  });

  // Video mutations

  const uploadVideo = useMutation({
    mutationFn: async ({
      lectureId,
      file,
      durationSeconds,
    }: UploadVideoVariables) => {
      const formData = new FormData();

      formData.append("video", file);
      formData.append("duration_seconds", String(durationSeconds));

      return uploadLectureResource(courseId, lectureId, "video", formData);
    },

    onSuccess: replaceLecture,
  });

  const deleteVideo = useMutation({
    mutationFn: async (lectureId: number) => {
      const result = await deleteLectureVideoAction(courseId, lectureId);

      return unwrapResult(result);
    },

    onSuccess: replaceLecture,
  });

  // Attachment mutations
 
  const attachFile = useMutation({
    mutationFn: async ({ lectureId, file }: AttachFileVariables) => {
      const formData = new FormData();

      formData.append("file", file);

      return uploadLectureResource(
        courseId,
        lectureId,
        "attachments",
        formData,
      );
    },

    onSuccess: replaceLecture,
  });

  const deleteAttachment = useMutation({
    mutationFn: async ({
      lectureId,
      attachmentId,
    }: {
      lectureId: number;
      attachmentId: number;
    }) => {
      const result = await deleteLectureAttachmentAction(
        courseId,
        lectureId,
        attachmentId,
      );

      return unwrapResult(result);
    },

    onSuccess: replaceLecture,
  });

  // Caption mutations
 
  const addCaption = useMutation({
    mutationFn: async ({ lectureId, file, language }: AddCaptionVariables) => {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("language", language);

      return uploadLectureResource(courseId, lectureId, "captions", formData);
    },

    onSuccess: replaceLecture,
  });

  const deleteCaptions = useMutation({
    mutationFn: async (lectureId: number) => {
      const result = await deleteLectureCaptionsAction(courseId, lectureId);

      return unwrapResult(result);
    },

    onSuccess: replaceLecture,
  });

  
  // Notes mutations
  
  const saveNotes = useMutation({
    mutationFn: async ({
      lectureId,
      notes,
      file,
      removeFile,
    }: SaveNotesVariables) => {
      const formData = new FormData();

      formData.append("notes", notes);

      if (file) {
        formData.append("notes_file", file);
      }

      if (removeFile) {
        formData.append("remove_notes_file", "true");
      }

      return uploadLectureResource(courseId, lectureId, "notes", formData);
    },

    onSuccess: replaceLecture,
  });

  return {
    sections: query.data ?? initialCurriculum,
    isLoading: query.isLoading,

    createSection,
    renameSection,
    deleteSection,
    reorderSections,

    createLecture,
    updateLecture,
    deleteLecture,
    reorderLectures,

    uploadVideo,
    deleteVideo,

    attachFile,
    deleteAttachment,

    addCaption,
    deleteCaptions,

    saveNotes,
  };
}
