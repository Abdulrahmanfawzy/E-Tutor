"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import { useTranslations } from "next-intl";
import { Grip, Pencil, Plus, Trash2 } from "lucide-react";
import CurriculumLecture from "./curriculum-lecture";
import InlineNameEditor from "./inline-name-editor";
import type { ApiCurriculumSection } from "../../types/curriculum-api.types";
import type { UpdateLecturePayload } from "../../types/curriculum-api.types";

interface CurriculumSectionProps {
  section: ApiCurriculumSection;
  index: number;

  onRename: (title: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onAddLecture: () => Promise<void>;

  onRenameLecture: (lectureId: number, title: string) => Promise<void>;

  onDeleteLecture: (lectureId: number) => Promise<void>;

  onUpdateLecture: (
    lectureId: number,
    payload: UpdateLecturePayload,
  ) => Promise<void>;

  onUploadVideo: (
    lectureId: number,
    file: File,
    duration: number,
  ) => Promise<void>;

  onDeleteVideo: (lectureId: number) => Promise<void>;

  onAttachFile: (lectureId: number, file: File) => Promise<void>;

  onDeleteAttachment: (
    lectureId: number,
    attachmentId: number,
  ) => Promise<void>;

  onAddCaption: (
    lectureId: number,
    file: File,
    language: string,
  ) => Promise<void>;

  onDeleteCaptions: (lectureId: number) => Promise<void>;

  onSaveNotes: (
    lectureId: number,
    notes: string,
    file?: File,
    removeFile?: boolean,
  ) => Promise<void>;

  onStartSectionDrag: (event: DragEvent<HTMLButtonElement>) => void;

  onStartLectureDrag: (
    event: DragEvent<HTMLButtonElement>,
    lectureId: number,
  ) => void;

  onDragEnd: () => void;
  onDragOver: (event: DragEvent<HTMLElement>) => void;
  onDropSection: (event: DragEvent<HTMLElement>) => void;
  onDropLecture: (event: DragEvent<HTMLElement>, lectureId: number) => void;
}

export default function CurriculumSection({
  section,
  index,
  onRename,
  onDelete,
  onAddLecture,
  onRenameLecture,
  onDeleteLecture,
  onUpdateLecture,
  onUploadVideo,
  onDeleteVideo,
  onAttachFile,
  onDeleteAttachment,
  onAddCaption,
  onDeleteCaptions,
  onSaveNotes,
  onStartSectionDrag,
  onStartLectureDrag,
  onDragEnd,
  onDragOver,
  onDropSection,
  onDropLecture,
}: CurriculumSectionProps) {
  const t = useTranslations("createCourse");

  const [isEditing, setIsEditing] = useState(false);

  return (
    <section
      className="bg-gray-50 p-4 sm:p-5"
      onDragOver={onDragOver}
      onDrop={onDropSection}
    >
      <div className="mb-4 flex min-h-7 flex-wrap items-center gap-2">
        <button
          type="button"
          draggable
          aria-label="Drag section to reorder"
          onDragStart={onStartSectionDrag}
          onDragEnd={onDragEnd}
          className="cursor-grab touch-none text-gray-600 active:cursor-grabbing"
        >
          <Grip aria-hidden="true" className="size-4" />
        </button>

        {isEditing ? (
          <InlineNameEditor
            value={section.title}
            onSave={(value) => {
              void onRename(value).catch(() => undefined);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
            className="min-w-45 flex-1"
          />
        ) : (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-900">
            <span className="font-medium">
              {t("curriculum.sectionLabel", {
                number: String(index + 1).padStart(2, "0"),
              })}
            </span>

            <span className="truncate">{section.title}</span>
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label={t("curriculum.addLecture")}
            onClick={() => {
              void onAddLecture().catch(() => undefined);
            }}
            className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-gray-900"
          >
            <Plus className="size-5" />
          </button>

          <button
            type="button"
            aria-label={t("curriculum.editSectionName")}
            onClick={() => setIsEditing(true)}
            className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-gray-900"
          >
            <Pencil className="size-4" />
          </button>

          <button
            type="button"
            aria-label={t("curriculum.deleteSection", {
              index: index + 1,
            })}
            onClick={() => {
              void onDelete().catch(() => undefined);
            }}
            className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-red-500"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {section.lectures.map((lecture) => (
          <CurriculumLecture
            key={lecture.id}
            lecture={lecture}
            onRename={(title) => onRenameLecture(lecture.id, title)}
            onDelete={() => onDeleteLecture(lecture.id)}
            onUpdate={(payload) => onUpdateLecture(lecture.id, payload)}
            onUploadVideo={(file, duration) =>
              onUploadVideo(lecture.id, file, duration)
            }
            onDeleteVideo={() => onDeleteVideo(lecture.id)}
            onAttachFile={(file) => onAttachFile(lecture.id, file)}
            onDeleteAttachment={(attachmentId) =>
              onDeleteAttachment(lecture.id, attachmentId)
            }
            onAddCaption={(file, language) =>
              onAddCaption(lecture.id, file, language)
            }
            onDeleteCaptions={() => onDeleteCaptions(lecture.id)}
            onSaveNotes={(notes, file, removeFile) =>
              onSaveNotes(lecture.id, notes, file, removeFile)
            }
            onStartDrag={(event) => onStartLectureDrag(event, lecture.id)}
            onDragEnd={onDragEnd}
            onDragOver={onDragOver}
            onDrop={(event) => onDropLecture(event, lecture.id)}
          />
        ))}

        {section.lectures.length === 0 && (
          <p className="bg-white px-4 py-5 text-center text-sm text-gray-500">
            {t("curriculum.emptySection")}
          </p>
        )}
      </div>
    </section>
  );
}
