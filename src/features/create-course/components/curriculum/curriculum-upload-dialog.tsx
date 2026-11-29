"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

interface CurriculumUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (file: File) => Promise<void>;
}

const MAX_FILE_SIZE = 100 * 1024 * 1024;

const ALLOWED_EXTENSIONS = /\.(pdf|zip|docx|pptx)$/i;

export default function CurriculumUploadDialog({
  open,
  onOpenChange,
  onConfirm,
}: CurriculumUploadDialogProps) {
  const t = useTranslations("createCourse");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [error, setError] = useState("");

  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!open) {
      setSelectedFile(null);
      setError("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [open]);

  const handleFileSelect = (file?: File) => {
    if (!file) return;

    setError("");
    setSelectedFile(null);

    if (!ALLOWED_EXTENSIONS.test(file.name)) {
      setError("Only PDF, ZIP, DOCX and PPTX files are supported.");

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Attachment size cannot exceed 100 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleConfirm = async () => {
    if (!selectedFile || isUploading) return;

    try {
      setIsUploading(true);
      setError("");

      await onConfirm(selectedFile);

      onOpenChange(false);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Attachment upload failed.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    handleFileSelect(event.dataTransfer.files?.[0]);
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-gray-900/80" />

        <Dialog.Popup
          aria-describedby="curriculum-upload-description"
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-32px)] max-w-139.25 -translate-x-1/2 -translate-y-1/2 border border-gray-100 bg-white text-gray-900 shadow-xl outline-none"
        >
          <div className="flex h-11.25 items-center justify-between border-b border-gray-100 px-4">
            <Dialog.Title className="text-sm font-medium text-gray-900">
              {t("uploadDialog.attachFileTitle")}
            </Dialog.Title>

            <Dialog.Close
              aria-label={t("common.closeDialog")}
              className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-gray-900"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <div className="px-5 pt-5">
            <div
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              className="flex h-21.75 w-full flex-col items-center justify-center border border-gray-100 bg-white"
            >
              {selectedFile ? (
                <>
                  <p
                    className="max-w-[90%] truncate text-sm font-medium text-gray-900"
                    title={selectedFile.name}
                  >
                    {selectedFile.name}
                  </p>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-1 text-xs text-purple-500 hover:underline"
                  >
                    {t("uploadDialog.replaceFile")}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-900">
                    {t("uploadDialog.attachFile")}
                  </p>

                  <p className="mt-2 text-xs text-gray-500">
                    {t("uploadDialog.dragDrop")}{" "}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-medium text-gray-600 hover:text-orange-500"
                    >
                      {t("uploadDialog.browseFile")}
                    </button>
                  </p>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.zip,.docx,.pptx"
              className="sr-only"
              tabIndex={-1}
              aria-label={t("uploadDialog.chooseAttachment")}
              onChange={(event) => {
                handleFileSelect(event.target.files?.[0]);

                event.target.value = "";
              }}
            />

            <p
              id="curriculum-upload-description"
              className="mt-3 text-xs text-gray-500"
            >
              Supported formats: PDF, ZIP, DOCX and PPTX. Maximum file size: 100
              MB.
            </p>

            {error && (
              <p role="alert" className="mt-2 text-xs text-red-500">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-5">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => onOpenChange(false)}
              className="h-10.5 min-w-22 bg-gray-50 px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              {t("common.cancel")}
            </button>

            <button
              type="button"
              disabled={!selectedFile || isUploading}
              onClick={handleConfirm}
              className="h-10.5 min-w-28 bg-orange-400 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-500 disabled:cursor-not-allowed disabled:bg-orange-100 disabled:text-white"
            >
              {isUploading ? "Uploading..." : t("uploadDialog.attachFile")}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
