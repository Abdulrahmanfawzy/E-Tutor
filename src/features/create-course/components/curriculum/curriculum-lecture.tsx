"use client";

import { useState } from "react";

import type { DragEvent } from "react";

import { useTranslations } from "next-intl";
import { ChevronDown, ChevronUp, Grip, Pencil, Trash2 } from "lucide-react";
import CurriculumContentMenu from "./curriculum-content-menu";
import CurriculumTextContentDialog from "./curriculum-content-dialog";
import CurriculumVideoDialog from "./curriculum-video-dialog";
import CurriculumUploadDialog from "./curriculum-upload-dialog";
import InlineNameEditor from "./inline-name-editor";


import type {
  ApiCurriculumLecture,
  UpdateLecturePayload,
} from "../../types/curriculum-api.types";

import type {
  LectureContentType,
  LectureTextContentType,
} from "../../types/course-types";

interface DialogSaveOptions {
  file?: File;
  language?: string;
  removeFile?: boolean;
}

interface CurriculumLectureProps {
  lecture: ApiCurriculumLecture;

  onRename: (title: string) => Promise<void>;
  onDelete: () => Promise<void>;

  onUpdate: (payload: UpdateLecturePayload) => Promise<void>;

  onUploadVideo: (file: File, duration: number) => Promise<void>;

  onDeleteVideo: () => Promise<void>;

  onAttachFile: (file: File) => Promise<void>;

  onDeleteAttachment: (attachmentId: number) => Promise<void>;

  onAddCaption: (file: File, language: string) => Promise<void>;

  onDeleteCaptions: () => Promise<void>;

  onSaveNotes: (
    notes: string,
    file?: File,
    removeFile?: boolean,
  ) => Promise<void>;

  onStartDrag: (event: DragEvent<HTMLButtonElement>) => void;

  onDragEnd: () => void;

  onDragOver: (event: DragEvent<HTMLElement>) => void;

  onDrop: (event: DragEvent<HTMLElement>) => void;
}

function getFileName(url: string | null): string {
  if (!url) return "";

  try {
    const pathname = new URL(url).pathname;

    return decodeURIComponent(pathname.split("/").pop() ?? "");
  } catch {
    return url.split("/").pop() ?? "";
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function convertPlainTextToHtml(value: string): string {
  if (!value.trim()) return "";

  if (/<\/?[a-z][\s\S]*>/i.test(value)) {
    return value;
  }

  return `<p>${escapeHtml(value).replace(/\r?\n/g, "<br>")}</p>`;
}

function getTextContentValue(
  lecture: ApiCurriculumLecture,
  contentType: LectureTextContentType,
): string {
  switch (contentType) {
    case "Captions":
      return "";

    case "Description":
      return lecture.description ?? "";

    case "Lecture Notes":
      return lecture.notes ?? "";
  }
}

export default function CurriculumLecture({
  lecture,

  onRename,
  onDelete,
  onUpdate,
  onUploadVideo,
  onDeleteVideo,
  onAttachFile,
  onDeleteAttachment,
  onAddCaption,
  onDeleteCaptions,
  onSaveNotes,
  onStartDrag,
  onDragEnd,
  onDragOver,
  onDrop,
}: CurriculumLectureProps) {
  const t = useTranslations("createCourse");

  const [isEditing, setIsEditing] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [textDialogType, setTextDialogType] =
    useState<LectureTextContentType | null>(null);

  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false);

  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

  const selectContent = (contentType: LectureContentType) => {
    setIsMenuOpen(false);

    switch (contentType) {
      case "Video":
        setIsVideoDialogOpen(true);
        return;

      case "Attach File":
        setIsUploadDialogOpen(true);
        return;

      case "Captions":
      case "Description":
      case "Lecture Notes":
        setTextDialogType(contentType);
        return;
    }
  };

  const handleTextDialogSave = async (
    value: string,
    options: DialogSaveOptions,
  ) => {
    if (!textDialogType) return;

    switch (textDialogType) {
      case "Captions": {
        if (!options.file || !options.language?.trim()) {
          throw new Error("A caption file and language are required.");
        }

        await onAddCaption(options.file, options.language.trim());

        break;
      }

      case "Description": {
        await onUpdate({
          description: value,
        });

        break;
      }

      case "Lecture Notes": {
        await onSaveNotes(
          convertPlainTextToHtml(value),
          options.file,
          options.removeFile,
        );

        break;
      }
    }

    setTextDialogType(null);
  };

  return (
    <div
      className="relative overflow-visible"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Lecture header */}
      <div className="relative z-10 flex min-h-13.75 items-center gap-2 bg-white px-3 sm:px-4">
        <button
          type="button"
          draggable
          aria-label="Drag lecture to reorder"
          onDragStart={onStartDrag}
          onDragEnd={onDragEnd}
          className="cursor-grab touch-none text-gray-400 active:cursor-grabbing"
        >
          <Grip aria-hidden="true" className="size-4" />
        </button>

        {isEditing ? (
          <InlineNameEditor
            value={lecture.title}
            onSave={(value) => {
              void onRename(value).catch(() => undefined);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
            className="flex-1"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-sm text-gray-900">
            {lecture.title}
          </span>
        )}

        <label className="flex shrink-0 items-center gap-1.5 text-xs text-gray-500">
          <input
            type="checkbox"
            checked={lecture.is_preview}
            onChange={(event) => {
              void onUpdate({
                is_preview: event.target.checked,
              }).catch(() => undefined);
            }}
            className="size-3.5 accent-orange-500"
          />
          Free preview
        </label>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="flex h-[35px] items-center gap-2 bg-orange-50 px-3 text-xs font-medium text-orange-500 transition-colors hover:bg-orange-100 sm:px-4"
          >
            {t("curriculum.contents")}

            {isMenuOpen ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>

          <button
            type="button"
            aria-label={t("common.editNamed", {
              name: lecture.title,
            })}
            onClick={() => setIsEditing(true)}
            className="flex size-6 items-center justify-center text-gray-500 hover:text-gray-900"
          >
            <Pencil className="size-4" />
          </button>

          <button
            type="button"
            aria-label={t("common.deleteNamed", {
              name: lecture.title,
            })}
            onClick={() => {
              void onDelete().catch(() => undefined);
            }}
            className="flex size-6 items-center justify-center text-gray-400 hover:text-red-500"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>

      {/* Content menu */}
      {isMenuOpen && (
        <div className="relative z-50">
          <CurriculumContentMenu onSelect={selectContent} />
        </div>
      )}

      {/* Video */}
      {lecture.video && (
        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <a
              href={lecture.video.url}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 truncate text-xs text-orange-500 hover:underline"
            >
              {lecture.video.name}
            </a>

            <button
              type="button"
              onClick={() => {
                void onDeleteVideo().catch(() => undefined);
              }}
              className="shrink-0 text-xs text-gray-500 hover:text-red-500"
            >
              {t("common.clear")}
            </button>
          </div>

          <p className="mt-1 text-xs text-gray-400">
            {Math.round(lecture.video.duration_seconds / 60)} min
          </p>
        </div>
      )}

      {/* Attachments */}
      {lecture.attachments.length > 0 && (
        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <p className="mb-2 text-xs font-medium text-gray-700">
            {t("contentTypes.attachFile")}
          </p>

          <div className="space-y-2">
            {lecture.attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between gap-3"
              >
                <a
                  href={attachment.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 truncate text-xs text-orange-500 hover:underline"
                >
                  {attachment.title}
                </a>

                <button
                  type="button"
                  onClick={() => {
                    void onDeleteAttachment(attachment.id).catch(
                      () => undefined,
                    );
                  }}
                  className="shrink-0 text-xs text-gray-500 hover:text-red-500"
                >
                  {t("common.delete")}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Captions */}
      {lecture.captions.length > 0 && (
        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-gray-700">
              {t("contentTypes.captions")}
            </p>

            <button
              type="button"
              onClick={() => {
                void onDeleteCaptions().catch(() => undefined);
              }}
              className="text-xs text-gray-500 hover:text-red-500"
            >
              Remove captions
            </button>
          </div>

          <div className="space-y-2">
            {lecture.captions.map((caption) => (
              <a
                key={caption.id}
                href={caption.file_url}
                target="_blank"
                rel="noreferrer"
                className="block text-xs text-orange-500 hover:underline"
              >
                {caption.language}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      {lecture.description && (
        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <div className="mb-1 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-gray-700">
              {t("contentTypes.description")}
            </p>

            <button
              type="button"
              onClick={() => setTextDialogType("Description")}
              className="text-xs text-orange-500 hover:text-orange-600"
            >
              {t("common.edit")}
            </button>
          </div>

          <p className="line-clamp-2 whitespace-pre-wrap text-xs text-gray-500">
            {lecture.description}
          </p>
        </div>
      )}

      {/* Lecture notes */}
      {(lecture.notes || lecture.notes_file_url) && (
        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <div className="mb-1 flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-gray-700">
              {t("contentTypes.lectureNotes")}
            </p>

            <button
              type="button"
              onClick={() => setTextDialogType("Lecture Notes")}
              className="text-xs text-orange-500 hover:text-orange-600"
            >
              {t("common.edit")}
            </button>
          </div>

          {lecture.notes && (
            <p className="line-clamp-3 whitespace-pre-wrap break-words text-xs text-gray-500">
              {lecture.notes.replace(/<[^>]*>/g, " ")}
            </p>
          )}

          {lecture.notes_file_url && (
            <a
              href={lecture.notes_file_url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block text-xs text-orange-500 hover:underline"
            >
              {getFileName(lecture.notes_file_url)}
            </a>
          )}
        </div>
      )}

      {/* Video upload */}
      <CurriculumVideoDialog
        open={isVideoDialogOpen}
        onOpenChange={setIsVideoDialogOpen}
        onUpload={onUploadVideo}
      />

      {/* Attachment upload */}
      <CurriculumUploadDialog
        open={isUploadDialogOpen}
        onOpenChange={setIsUploadDialogOpen}
        onConfirm={onAttachFile}
      />

      {/* Captions / description / notes dialog */}
      {textDialogType && (
        <CurriculumTextContentDialog
          key={`${lecture.id}-${textDialogType}`}
          contentType={textDialogType}
          initialValue={getTextContentValue(lecture, textDialogType)}
          initialFileName={
            textDialogType === "Lecture Notes"
              ? getFileName(lecture.notes_file_url)
              : ""
          }
          onClose={() => setTextDialogType(null)}
          onSave={handleTextDialogSave}
        />
      )}
    </div>
  );
}
