import { FileText } from "lucide-react";
import type { Attachment } from "../types/Lecture-types";

export function AttachmentItem({ attachment }: { attachment: Attachment }) {
  const { name, size, url } = attachment;

  return (
    <li className="flex flex-col items-stretch gap-3 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <FileText className="size-8 shrink-0 text-orange-500" strokeWidth={1.5} />
        <div className="min-w-0 leading-tight">
          <p className="break-words text-sm text-slate-900">{name}</p>
          <p className="mt-1 text-[11px] text-slate-400">{size}</p>
        </div>
      </div>
      <a
        href={url}
        download
        className="inline-flex w-full shrink-0 items-center justify-center rounded-sm bg-orange-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 sm:w-auto sm:px-8"
      >
        Download File
      </a>
    </li>
  );
}
