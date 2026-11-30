"use client";

import { useState, type FormEvent } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ReplyFormProps {
  onSubmit: (body: string) => Promise<boolean>;
  isSubmitting?: boolean;
  placeholder?: string;
  buttonLabel?: string;
}

export function ReplyForm({
  onSubmit,
  isSubmitting = false,
  placeholder = "Write your reply",
  buttonLabel = "Post Reply",
}: ReplyFormProps) {
  const [body, setBody] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedBody = body.trim();
    if (!trimmedBody || isSubmitting) return;

    if (await onSubmit(trimmedBody)) setBody("");
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="flex min-w-0 items-center border border-slate-200 bg-white"
    >
      <MessageSquare className="ml-2 size-4 shrink-0 text-slate-500 sm:ml-3" />
      <Input
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 min-w-0 rounded-none border-0 px-2 text-xs shadow-none focus-visible:ring-0 sm:px-3"
      />
      <Button
        type="submit"
        disabled={!body.trim() || isSubmitting}
        className="h-10 shrink-0 rounded-none bg-orange-500 px-3 text-[10px] font-medium text-white hover:bg-orange-600 sm:px-6 sm:text-xs"
      >
        {isSubmitting ? "Posting..." : buttonLabel}
      </Button>
    </form>
  );
}
