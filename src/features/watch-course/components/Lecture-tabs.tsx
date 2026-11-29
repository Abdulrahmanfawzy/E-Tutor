import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { NotesSection } from "./notes-section";
import { LectureDetails } from "../types/Lecture-types";
import { AttachmentsSection } from "./Attchment-section";
import { DescriptionSection } from "./description";

interface LectureTabsProps {
  details: LectureDetails;
  comments?: ReactNode;
}

const triggerClass = cn(
  "relative min-h-9 flex-none rounded-md border-0 bg-transparent px-3 py-2 text-xs font-medium text-slate-500 shadow-none transition-colors hover:bg-white/70 hover:text-slate-900 sm:min-h-10 sm:px-4 sm:text-sm",
  "data-active:bg-white data-active:text-orange-600 data-active:shadow-sm",
  "after:hidden",
);

export function LectureTabs({ details, comments }: LectureTabsProps) {
  const notes = <NotesSection blocks={details.notes} downloadUrl={details.notesUrl} />;
  const attachments = <AttachmentsSection attachments={details.attachments} />;

  return (
    <Tabs defaultValue="description" className="w-full min-w-0 gap-5 sm:gap-8">
      <TabsList
        style={{ height: "auto" }}
        className="flex h-auto w-full flex-wrap items-center justify-start gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1.5 sm:gap-2"
      >
        <TabsTrigger value="description" className={triggerClass}>Description</TabsTrigger>
        <TabsTrigger value="notes" className={triggerClass}>Lectures Notes</TabsTrigger>
        <TabsTrigger value="attachments" className={triggerClass}>
          Attach File
          <span className="ml-2 rounded-sm bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-orange-500">
            {String(details.attachments.length).padStart(2, "0")}
          </span>
        </TabsTrigger>
        <TabsTrigger value="comments" className={triggerClass}>Comments</TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="min-h-0 min-w-0 space-y-8 sm:space-y-10">
        <DescriptionSection paragraphs={details.description} />
        {notes}
        {attachments}
      </TabsContent>
      <TabsContent value="notes" className="min-h-0 min-w-0">{notes}</TabsContent>
      <TabsContent value="attachments" className="min-h-0 min-w-0">{attachments}</TabsContent>
      <TabsContent value="comments" className="min-h-0 min-w-0">
        {comments ?? <p className="py-10 text-center text-sm text-slate-500">No comments yet.</p>}
      </TabsContent>
    </Tabs>
  );
}
