import { Download } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { ContentBlock } from "../types/Lecture-types";
import { RichText } from "./rich-text";


interface NotesSectionProps {
  blocks: ContentBlock[];
  downloadUrl?: string | null;
}

export function NotesSection({ blocks, downloadUrl }: NotesSectionProps) {
  return (
    <section className="w-full min-w-0 space-y-4 sm:max-w-[600px] sm:space-y-5">
      <SectionHeading
        title="Lecture Notes"
        action={downloadUrl ? (
          <a
            href={downloadUrl}
            download
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-orange-50 px-4 py-2 text-xs font-medium text-orange-500 transition-colors hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
          >
            <Download className="size-4" />
            Download Notes
          </a>
        ) : undefined}
      />
      <RichText blocks={blocks} />
    </section>
  );
}
