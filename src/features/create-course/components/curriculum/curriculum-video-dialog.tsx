"use client";

import { useEffect, useRef, useState } from "react";

import { useTranslations } from "next-intl";

import { Dialog } from "@base-ui/react/dialog";

import { X } from "lucide-react";

interface CurriculumVideoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  onUpload: (file: File, durationSeconds: number) => Promise<void>;
}

const MAX_FILE_SIZE = 4 * 1024 * 1024 * 1024;
const MIN_VIDEO_HEIGHT = 720;

interface VideoMetadata {
  height: number;
  duration: number;
}

function getVideoMetadata(file: File): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");

    const objectUrl = URL.createObjectURL(file);

    video.preload = "metadata";

    video.onloadedmetadata = () => {
      const metadata = {
        height: video.videoHeight,
        duration: video.duration,
      };

      URL.revokeObjectURL(objectUrl);

      resolve(metadata);
    };

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);

      reject(new Error("Unable to read video metadata."));
    };

    video.src = objectUrl;
  });
}

export default function CurriculumVideoDialog({
  open,
  onOpenChange,
  onUpload,
}: CurriculumVideoDialogProps) {
  const t = useTranslations("createCourse");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);

  const [isUploading, setIsUploading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setSelectedFile(null);
      setDurationSeconds(null);
      setError("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }, [open]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSelectedFile(null);
    setDurationSeconds(null);

    const validExtension = /\.(mp4|mov|webm)$/i.test(file.name);

    if (!validExtension) {
      setError(t("videoDialog.errors.invalidVideo"));
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError(t("videoDialog.errors.videoTooLarge"));
      event.target.value = "";
      return;
    }

    try {
      const metadata = await getVideoMetadata(file);

      if (metadata.height < MIN_VIDEO_HEIGHT) {
        setError(t("videoDialog.errors.lowResolution"));
        event.target.value = "";
        return;
      }

      const duration = Math.floor(metadata.duration);

      if (!Number.isFinite(duration) || duration < 1 || duration > 86400) {
        setError("Invalid video duration.");
        event.target.value = "";
        return;
      }

      setSelectedFile(file);
      setDurationSeconds(duration);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to read video.",
      );

      event.target.value = "";
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !durationSeconds || isUploading) {
      return;
    }

    try {
      setIsUploading(true);
      setError("");

      await onUpload(selectedFile, durationSeconds);

      onOpenChange(false);
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Video upload failed.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/80" />

        <Dialog.Popup
          aria-describedby="lecture-video-description"
          className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-162 -translate-x-1/2 -translate-y-1/2 bg-white shadow-xl outline-none"
        >
          <div className="flex h-13.5 items-center justify-between border-b border-gray-100 px-[22px]">
            <Dialog.Title className="text-sm font-semibold text-gray-900">
              {t("videoDialog.title")}
            </Dialog.Title>

            <button
              type="button"
              aria-label={t("common.closeDialog")}
              onClick={() => onOpenChange(false)}
              className="flex size-7 items-center justify-center text-gray-400 transition-colors hover:text-gray-900"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="px-5.5 pt-6">
            <div className="flex h-12 w-full border border-gray-100">
              <div className="flex min-w-0 flex-1 items-center overflow-hidden px-4">
                <span
                  className={`truncate text-sm ${
                    selectedFile ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  {selectedFile?.name || t("videoDialog.uploadFiles")}
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".mp4,.mov,.webm"
                className="hidden"
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-full w-33.25 shrink-0 items-center justify-center bg-gray-100 px-3 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-200"
              >
                {t("videoDialog.uploadFile")}
              </button>
            </div>

            <Dialog.Description
              id="lecture-video-description"
              className="mt-4 text-xs leading-5 text-gray-600"
            >
              <span className="font-semibold text-gray-900">
                {t("videoDialog.noteLabel")}
              </span>{" "}
              {t("videoDialog.note")}
            </Dialog.Description>

            {durationSeconds !== null && (
              <p className="mt-2 text-xs text-gray-500">
                Duration: {durationSeconds} seconds
              </p>
            )}

            {error && (
              <p role="alert" className="mt-2 text-xs text-red-500">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 px-5.5 pb-6 pt-6">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => onOpenChange(false)}
              className="flex h-12 min-w-25.5 items-center justify-center bg-gray-50 px-5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              {t("common.cancel")}
            </button>

            <button
              type="button"
              disabled={!selectedFile || !durationSeconds || isUploading}
              onClick={handleUpload}
              className="flex h-12 min-w-38.25 items-center justify-center bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-200 disabled:text-white"
            >
              {isUploading ? "Uploading..." : t("videoDialog.uploadVideo")}
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
