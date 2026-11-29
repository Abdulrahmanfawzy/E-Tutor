import { Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ReplyButton } from "./replay-button";
import { ReplyForm } from "./replay-form";
import type { Comment } from "../types/Comments";

interface CommentItemProps {
  comment: Comment;
  isReply?: boolean;
  replyingToId: string | null;
  onToggleReply: (commentId: string) => void;
  onSubmitReply: (commentId: string, body: string) => Promise<boolean>;
  onDelete: (commentId: string) => void;
  isSubmitting: boolean;
  deletingCommentIds: ReadonlySet<string>;
}

const threadClass = "ml-2 space-y-5 border-l border-slate-200 pl-4 sm:ml-4 sm:pl-6";
const tickClass = "relative before:absolute before:-left-6 before:top-4 before:w-5 before:border-t before:border-slate-200";

export function CommentItem({
  comment,
  isReply = false,
  replyingToId,
  onToggleReply,
  onSubmitReply,
  onDelete,
  isSubmitting,
  deletingCommentIds,
}: CommentItemProps) {
  const {
    id,
    authorName,
    authorAvatarUrl,
    postedAt,
    content,
    isAdmin,
    canDelete,
    replies,
  } = comment;
  const isReplying = replyingToId === id;
  const isDeleting = deletingCommentIds.has(id);

  return (
    <li className="space-y-4">
      <article className={cn("flex gap-3", isReply && tickClass)}>
        <Avatar className="size-8 shrink-0">
          <AvatarImage src={authorAvatarUrl} alt={authorName} className="object-cover" />
          <AvatarFallback>{authorName[0] || "U"}</AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-2">
          <header className="flex flex-wrap items-center gap-2 text-xs">
            <h4 className="font-medium text-slate-900">{authorName}</h4>
            {isAdmin && (
              <Badge className="rounded-sm bg-violet-600 px-1.5 py-0 text-[9px] font-medium uppercase text-white">
                Admin
              </Badge>
            )}
            <span aria-hidden className="size-1 rounded-full bg-slate-400" />
            <time className="text-[11px] text-slate-400">{postedAt}</time>
          </header>
          <p className="break-words whitespace-pre-line text-xs leading-relaxed text-slate-600">
            {content}
          </p>
          <div className="flex items-center gap-4">
            <ReplyButton active={isReplying} onClick={() => onToggleReply(id)} />
            {canDelete && (
              <button
                type="button"
                onClick={() => onDelete(id)}
                disabled={isDeleting}
                aria-label={`Delete comment by ${authorName}`}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 transition-colors hover:text-red-600 disabled:opacity-50"
              >
                <Trash2 className="size-3.5" />
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            )}
          </div>
        </div>
      </article>

      {replies && replies.length > 0 && (
        <ul className={threadClass}>
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              isReply
              replyingToId={replyingToId}
              onToggleReply={onToggleReply}
              onSubmitReply={onSubmitReply}
              onDelete={onDelete}
              isSubmitting={isSubmitting}
              deletingCommentIds={deletingCommentIds}
            />
          ))}
        </ul>
      )}

      {isReplying && (
        <div className="ml-2 border-l border-slate-200 pl-4 sm:ml-4 sm:pl-6">
          <ReplyForm
            placeholder="Write your reply"
            buttonLabel="Post Reply"
            isSubmitting={isSubmitting}
            onSubmit={(body) => onSubmitReply(id, body)}
          />
        </div>
      )}
    </li>
  );
}
