"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

import { X } from "lucide-react";

import CurriculumFooter from "./curriculum-footer";
import CurriculumHeader from "./curriculum-header";
import CurriculumSection from "./curriculum-section";

import { useCourseCreation } from "../../context/course-creation-context";
import { useCurriculum } from "../../hooks/use-curriculum";

import type { ApiCurriculumSection } from "../../types/curriculum-api.types";

interface CurriculumPageProps {
  courseId: number;
  initialCurriculum: ApiCurriculumSection[];
}

interface DraggedItem {
  type: "section" | "lecture";
  id: number;
  sectionId?: number;
}

export default function CurriculumPage({
  courseId,
  initialCurriculum,
}: CurriculumPageProps) {
  const t = useTranslations("createCourse");
  const router = useRouter();
  const { setCourseId, setCurriculum } = useCourseCreation();

  const {
    sections,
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
  } = useCurriculum(courseId, initialCurriculum);

  useEffect(() => {
    setCourseId(courseId);
    setCurriculum(
      sections.map((section) => ({
        id: String(section.id),
        title: section.title,
        lectures: section.lectures.map((lecture) => ({
          id: String(lecture.id),
          title: lecture.title,
          description: lecture.description ?? undefined,
          lectureNotes: lecture.notes ?? undefined,
        })),
      })),
    );
  }, [courseId, sections, setCourseId, setCurriculum]);

  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);

  const totalLectures = useMemo(
    () =>
      sections.reduce((total, section) => total + section.lectures.length, 0),
    [sections],
  );

  const getErrorMessage = (error: unknown) =>
    error instanceof Error ? error.message : "An unexpected error occurred.";

  const runAction = async (
    action: Promise<unknown>,
    successMessage: string,
  ) => {
    setFeedback("");
    setFeedbackError(false);

    try {
      await action;
      setFeedback(successMessage);
    } catch (error) {
      setFeedback(getErrorMessage(error));
      setFeedbackError(true);

      throw error;
    }
  };

  const startSectionDrag = (
    event: React.DragEvent<HTMLButtonElement>,
    sectionId: number,
  ) => {
    event.stopPropagation();

    setDraggedItem({
      type: "section",
      id: sectionId,
    });

    event.dataTransfer.effectAllowed = "move";

    event.dataTransfer.setData("text/plain", `section:${sectionId}`);
  };

  const startLectureDrag = (
    event: React.DragEvent<HTMLButtonElement>,
    sectionId: number,
    lectureId: number,
  ) => {
    event.stopPropagation();

    setDraggedItem({
      type: "lecture",
      id: lectureId,
      sectionId,
    });

    event.dataTransfer.effectAllowed = "move";

    event.dataTransfer.setData("text/plain", `lecture:${lectureId}`);
  };

  const handleDragOver = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const finishDrag = () => {
    setDraggedItem(null);
  };

  // Reordering sections

  const reorderSectionTo = (targetSectionId: number) => {
    if (
      !draggedItem ||
      draggedItem.type !== "section" ||
      draggedItem.id === targetSectionId
    ) {
      finishDrag();
      return;
    }

    const fromIndex = sections.findIndex(
      (section) => section.id === draggedItem.id,
    );

    const toIndex = sections.findIndex(
      (section) => section.id === targetSectionId,
    );

    if (fromIndex === -1 || toIndex === -1) {
      finishDrag();
      return;
    }

    const reordered = [...sections];

    const [movedSection] = reordered.splice(fromIndex, 1);

    reordered.splice(toIndex, 0, movedSection);

    void runAction(
      reorderSections.mutateAsync(reordered.map((section) => section.id)),
      "Sections reordered successfully.",
    ).catch(() => undefined);

    finishDrag();
  };

  // Reordering / moving lectures

  const reorderLectureTo = (
    targetSectionId: number,
    targetLectureId?: number,
  ) => {
    if (!draggedItem || draggedItem.type !== "lecture") {
      finishDrag();
      return;
    }

    const sourceSectionId = draggedItem.sectionId;

    if (!sourceSectionId) {
      finishDrag();
      return;
    }

    if (draggedItem.id === targetLectureId) {
      finishDrag();
      return;
    }

    const updatedSections = sections.map((section) => ({
      ...section,
      lectures: [...section.lectures],
    }));

    const sourceSection = updatedSections.find(
      (section) => section.id === sourceSectionId,
    );

    const targetSection = updatedSections.find(
      (section) => section.id === targetSectionId,
    );

    if (!sourceSection || !targetSection) {
      finishDrag();
      return;
    }

    const sourceIndex = sourceSection.lectures.findIndex(
      (lecture) => lecture.id === draggedItem.id,
    );

    if (sourceIndex === -1) {
      finishDrag();
      return;
    }

    const [movingLecture] = sourceSection.lectures.splice(sourceIndex, 1);

    let targetIndex = targetSection.lectures.length;

    if (targetLectureId !== undefined) {
      const foundIndex = targetSection.lectures.findIndex(
        (lecture) => lecture.id === targetLectureId,
      );

      if (foundIndex !== -1) {
        targetIndex = foundIndex;
      }
    }

    targetSection.lectures.splice(targetIndex, 0, movingLecture);

    const payload = updatedSections.map((section) => ({
      id: section.id,
      lecture_ids: section.lectures.map((lecture) => lecture.id),
    }));

    void runAction(
      reorderLectures.mutateAsync({
        sections: payload,
      }),
      "Lectures reordered successfully.",
    ).catch(() => undefined);

    finishDrag();
  };

  const handleSectionDrop = (
    event: React.DragEvent<HTMLElement>,
    sectionId: number,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!draggedItem) return;

    if (draggedItem.type === "section") {
      reorderSectionTo(sectionId);
      return;
    }

    reorderLectureTo(sectionId);
  };

  const handleLectureDrop = (
    event: React.DragEvent<HTMLElement>,
    sectionId: number,
    lectureId: number,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!draggedItem || draggedItem.type !== "lecture") {
      return;
    }

    reorderLectureTo(sectionId, lectureId);
  };

  // Section actions

  const handleAddSection = () => {
    void runAction(
      createSection.mutateAsync(t("curriculum.defaultSectionName")),
      t("curriculum.feedback.sectionAdded"),
    ).catch(() => undefined);
  };

  const handleRenameSection = (sectionId: number, title: string) => {
    return runAction(
      renameSection.mutateAsync({
        sectionId,
        title,
      }),
      "Section renamed successfully.",
    );
  };

  const handleDeleteSection = (sectionId: number) => {
    return runAction(
      deleteSection.mutateAsync(sectionId),
      t("curriculum.feedback.sectionRemoved"),
    );
  };

  // Lecture actions

  const handleAddLecture = (sectionId: number) => {
    return runAction(
      createLecture.mutateAsync({
        sectionId,
        payload: {
          title: t("curriculum.defaultLectureName"),
        },
      }),
      t("curriculum.feedback.lectureAdded"),
    );
  };

  const handleRenameLecture = (lectureId: number, title: string) => {
    return runAction(
      updateLecture.mutateAsync({
        lectureId,
        payload: { title },
      }),
      "Lecture renamed successfully.",
    );
  };

  const handleDeleteLecture = (lectureId: number) => {
    return runAction(
      deleteLecture.mutateAsync(lectureId),
      t("curriculum.feedback.lectureRemoved"),
    );
  };

  const handleUpdateLecture = (
    lectureId: number,
    payload: {
      description?: string;
      is_preview?: boolean;
    },
  ) => {
    return runAction(
      updateLecture.mutateAsync({
        lectureId,
        payload,
      }),
      "Lecture updated successfully.",
    );
  };

  // Lecture content actions

  const handleUploadVideo = (
    lectureId: number,
    file: File,
    durationSeconds: number,
  ) => {
    return runAction(
      uploadVideo.mutateAsync({
        lectureId,
        file,
        durationSeconds,
      }),
      "Video uploaded successfully.",
    );
  };

  const handleDeleteVideo = (lectureId: number) => {
    return runAction(
      deleteVideo.mutateAsync(lectureId),
      "Video deleted successfully.",
    );
  };

  const handleAttachFile = (lectureId: number, file: File) => {
    return runAction(
      attachFile.mutateAsync({
        lectureId,
        file,
      }),
      "Attachment uploaded successfully.",
    );
  };

  const handleDeleteAttachment = (lectureId: number, attachmentId: number) => {
    return runAction(
      deleteAttachment.mutateAsync({
        lectureId,
        attachmentId,
      }),
      "Attachment deleted successfully.",
    );
  };

  const handleAddCaption = (
    lectureId: number,
    file: File,
    language: string,
  ) => {
    return runAction(
      addCaption.mutateAsync({
        lectureId,
        file,
        language,
      }),
      "Caption uploaded successfully.",
    );
  };

  const handleDeleteCaptions = (lectureId: number) => {
    return runAction(
      deleteCaptions.mutateAsync(lectureId),
      "Captions removed successfully.",
    );
  };

  const handleSaveNotes = (
    lectureId: number,
    notes: string,
    file?: File,
    removeFile?: boolean,
  ) => {
    return runAction(
      saveNotes.mutateAsync({
        lectureId,
        notes,
        file,
        removeFile,
      }),
      "Lecture notes saved successfully.",
    );
  };

  const handleSave = () => {
    setIsPreviewOpen(false);
    setFeedback("Curriculum changes are saved automatically.");
    setFeedbackError(false);
  };

  const handlePreview = () => {
    setFeedback("");
    setIsPreviewOpen(true);
  };

  const handlePrevious = () => {
    router.push(`/instructor/create-course/advanced?courseId=${courseId}`);
  };

  const handleNext = () => {
    router.push(`/instructor/create-course/publish?courseId=${courseId}`);
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[1134px] flex-col bg-white">
        <CurriculumHeader
          onSave={handleSave}
          onSaveAndPreview={handlePreview}
        />

        <div className="space-y-7 px-5 pt-8 sm:px-8 sm:pt-8">
          <div className="flex flex-col gap-7">
            {sections.map((section, index) => (
              <CurriculumSection
                key={section.id}
                section={section}
                index={index}
                onRename={(title) => handleRenameSection(section.id, title)}
                onDelete={() => handleDeleteSection(section.id)}
                onAddLecture={() => handleAddLecture(section.id)}
                onRenameLecture={(lectureId, title) =>
                  handleRenameLecture(lectureId, title)
                }
                onDeleteLecture={(lectureId) => handleDeleteLecture(lectureId)}
                onUpdateLecture={(lectureId, payload) =>
                  handleUpdateLecture(lectureId, payload)
                }
                onUploadVideo={(lectureId, file, duration) =>
                  handleUploadVideo(lectureId, file, duration)
                }
                onDeleteVideo={(lectureId) => handleDeleteVideo(lectureId)}
                onAttachFile={(lectureId, file) =>
                  handleAttachFile(lectureId, file)
                }
                onDeleteAttachment={(lectureId, attachmentId) =>
                  handleDeleteAttachment(lectureId, attachmentId)
                }
                onAddCaption={(lectureId, file, language) =>
                  handleAddCaption(lectureId, file, language)
                }
                onDeleteCaptions={(lectureId) =>
                  handleDeleteCaptions(lectureId)
                }
                onSaveNotes={(lectureId, notes, file, removeFile) =>
                  handleSaveNotes(lectureId, notes, file, removeFile)
                }
                onStartSectionDrag={(event) =>
                  startSectionDrag(event, section.id)
                }
                onStartLectureDrag={(event, lectureId) =>
                  startLectureDrag(event, section.id, lectureId)
                }
                onDragEnd={finishDrag}
                onDragOver={handleDragOver}
                onDropSection={(event) => handleSectionDrop(event, section.id)}
                onDropLecture={(event, lectureId) =>
                  handleLectureDrop(event, section.id, lectureId)
                }
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddSection}
            disabled={createSection.isPending}
            className="flex min-h-10.5 w-full items-center justify-center bg-orange-50 px-4 text-sm font-semibold text-orange-500 transition-colors hover:bg-orange-100 disabled:opacity-50"
          >
            {t("curriculum.addSections")}
          </button>
        </div>

        {feedback && (
          <p
            role={feedbackError ? "alert" : "status"}
            aria-live="polite"
            className={`px-5 pt-4 text-sm sm:px-8 ${
              feedbackError ? "text-red-600" : "text-gray-600"
            }`}
          >
            {feedback}
          </p>
        )}

        <CurriculumFooter onPrevious={handlePrevious} onNext={handleNext} />
      </div>

      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsPreviewOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="curriculum-preview-title"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto bg-white p-5 shadow-xl sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2
                  id="curriculum-preview-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {t("curriculum.preview.title")}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {t("curriculum.preview.summary", {
                    sections: sections.length,
                    lectures: totalLectures,
                  })}
                </p>
              </div>

              <button
                type="button"
                aria-label={t("curriculum.preview.close")}
                onClick={() => setIsPreviewOpen(false)}
                className="flex size-9 items-center justify-center text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-4">
              {sections.map((section, index) => (
                <div key={section.id} className="border border-gray-100 p-4">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t("curriculum.sectionHeading", {
                      number: String(index + 1).padStart(2, "0"),
                      title: section.title,
                    })}
                  </h3>

                  {section.lectures.length > 0 ? (
                    <ul className="mt-3 space-y-3">
                      {section.lectures.map((lecture) => (
                        <li key={lecture.id} className="text-sm text-gray-600">
                          <span>{lecture.title}</span>

                          {lecture.video && (
                            <p className="mt-1 text-xs text-gray-500">
                              {lecture.video.name}
                            </p>
                          )}

                          {lecture.description && (
                            <p className="mt-2 whitespace-pre-wrap text-xs text-gray-500">
                              {lecture.description}
                            </p>
                          )}

                          {lecture.is_preview && (
                            <p className="mt-1 text-xs text-orange-500">
                              Free preview
                            </p>
                          )}

                          {lecture.attachments.map((attachment) => (
                            <a
                              key={attachment.id}
                              href={attachment.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 block text-xs text-orange-500"
                            >
                              {attachment.title}
                            </a>
                          ))}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-gray-500">
                      {t("curriculum.noLecturesAdded")}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="bg-button-primary px-5 py-3 text-sm font-semibold text-white hover:bg-button-primary-hover"
              >
                {t("curriculum.preview.close")}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
