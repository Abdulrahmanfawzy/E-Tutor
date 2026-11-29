"use client";

import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

import type { LectureTextContentType } from "../../types/course-types";

interface DialogSaveOptions {
  file?: File;
  language?: string;
  removeFile?: boolean;
}

interface CurriculumTextContentDialogProps {
  contentType: LectureTextContentType;
  initialValue: string;
  initialFileName?: string;
  onClose: () => void;

  onSave: (value: string, options: DialogSaveOptions) => Promise<void>;
}

const MAX_CAPTION_SIZE = 2 * 1024 * 1024;
const MAX_NOTES_FILE_SIZE = 50 * 1024 * 1024;

export default function CurriculumTextContentDialog({
  contentType,
  initialValue,
  initialFileName = "",
  onClose,
  onSave,
}: CurriculumTextContentDialogProps) {
  const t = useTranslations("createCourse");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [value, setValue] = useState(initialValue);

  const [language, setLanguage] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [removeFile, setRemoveFile] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");

  const dialogConfig: Record<
    LectureTextContentType,
    {
      title: string;
      placeholder: string;
      description: string;
    }
  > = {
    Captions: {
      title: t("textDialog.captionsTitle"),
      placeholder: "",
      description: t("textDialog.captionsDescription"),
    },

    Description: {
      title: t("textDialog.descriptionTitle"),
      placeholder: t("textDialog.descriptionPlaceholder"),
      description: t("textDialog.descriptionDescription"),
    },

    "Lecture Notes": {
      title: t("textDialog.notesTitle"),
      placeholder: t("textDialog.notesPlaceholder"),
      description: t("textDialog.notesDescription"),
    },
  };

  const config = dialogConfig[contentType];

 useEffect(() => {
   setValue(initialValue);
   setSelectedFile(null);
   setLanguage("");
   setRemoveFile(false);
   setError("");
 }, [initialValue, initialFileName, contentType]);

  const fileAccept =
    contentType === "Captions"
      ? ".vtt,.srt"
      : ".pdf,.doc,.docx,.txt,.zip,.pptx";

  const handleFileSelection = (file?: File) => {
    if (!file) return;

    setError("");

    const name = file.name.toLowerCase();

    if (contentType === "Captions") {
      if (!/\.(vtt|srt)$/.test(name)) {
        setError("Captions must be a .vtt or .srt file.");
        return;
      }

      if (file.size > MAX_CAPTION_SIZE) {
        setError("Caption files cannot exceed 2 MB.");
        return;
      }
    }

    if (contentType === "Lecture Notes") {
      if (!/\.(pdf|doc|docx|txt|zip|pptx)$/.test(name)) {
        setError(
          "Unsupported notes file. Select PDF, DOC, DOCX, TXT, ZIP or PPTX.",
        );
        return;
      }

      if (file.size > MAX_NOTES_FILE_SIZE) {
        setError("Notes files cannot exceed 50 MB.");
        return;
      }
    }

    setSelectedFile(file);
    setRemoveFile(false);
  };

  const handleSave = async () => {
    setError("");

    if (contentType === "Captions") {
      if (!language.trim()) {
        setError("Please enter a caption language.");
        return;
      }

      if (!selectedFile) {
        setError("Please select a caption file.");
        return;
      }
    }

    try {
      setIsSaving(true);

      await onSave(value, {
        file: selectedFile ?? undefined,
        language,
        removeFile,
      });
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save content.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-gray-900/80" />

        <Dialog.Popup
          aria-describedby="curriculum-text-description"
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-32px)] max-w-139.25 -translate-x-1/2 -translate-y-1/2 border border-gray-100 bg-white text-gray-900 shadow-xl outline-none"
        >
          <div className="flex h-11.25 items-center justify-between border-b border-gray-100 px-4">
            <Dialog.Title className="text-sm font-medium text-gray-900">
              {config.title}
            </Dialog.Title>

            <Dialog.Close
              aria-label={t("common.closeDialog")}
              className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-gray-900"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <div className="px-5 pt-5">
            <p
              id="curriculum-text-description"
              className="mb-3 text-xs text-gray-600"
            >
              {config.description}
            </p>

            {contentType === "Captions" && (
              <div className="mb-4">
                <label className="mb-2 block text-xs font-medium text-gray-700">
                  Caption language
                </label>

                <input
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  maxLength={30}
                  placeholder="e.g. English"
                  className="h-10 w-full border border-gray-100 px-3 text-sm outline-none focus:border-orange-400"
                />
              </div>
            )}

            {contentType !== "Captions" && (
              <textarea
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder={config.placeholder}
                maxLength={contentType === "Description" ? 2000 : 50000}
                rows={6}
                className="w-full resize-y border border-gray-100 p-3 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-orange-400"
              />
            )}

            {(contentType === "Captions" ||
              contentType === "Lecture Notes") && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-gray-700">
                  {contentType === "Captions"
                    ? "Caption file"
                    : t("textDialog.attachFileOptional")}
                </p>

                <div className="flex min-h-10.5 items-center justify-between gap-3 border border-gray-100 px-3">
                  <span className="min-w-0 truncate text-xs text-gray-500">
                    {selectedFile?.name ||
                      (removeFile
                        ? t("common.noFileSelected")
                        : initialFileName || t("common.noFileSelected"))}
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={fileAccept}
                    className="hidden"
                    onChange={(event) => {
                      handleFileSelection(event.target.files?.[0]);

                      event.target.value = "";
                    }}
                  />

                  <div className="flex shrink-0 items-center gap-3">
                    {contentType === "Lecture Notes" &&
                      initialFileName &&
                      !removeFile &&
                      !selectedFile && (
                        <button
                          type="button"
                          onClick={() => {
                            setRemoveFile(true);
                            setSelectedFile(null);
                          }}
                          className="text-xs text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      )}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-medium text-orange-500 hover:text-orange-600"
                    >
                      {selectedFile || initialFileName
                        ? t("textDialog.replaceFile")
                        : t("textDialog.browseFile")}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="mt-3 text-xs text-red-500">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-5">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="h-10.5 min-w-22 bg-gray-50 px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              {t("common.cancel")}
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="h-10.5 min-w-28 bg-orange-400 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? "Saving..." : t("common.save")}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
