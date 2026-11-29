"use client";

import { useCallback, useEffect, useState } from "react";
import { ReplyForm } from "./replay-form";
import { CommentItem } from "./comment-item";
import { SectionHeading } from "./heading-comments";
import type { Comment } from "../types/Comments";

interface CommentsSectionProps {
  lectureId: string | null;
  totalCount: number;
}

type RecordValue = Record<string, unknown>;

interface CommentPage {
  comments: Comment[];
  totalCount: number | null;
}

function asRecord(value: unknown): RecordValue | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as RecordValue)
    : null;
}

function firstText(record: RecordValue | null, keys: string[]): string | null {
  if (!record) return null;

  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }

  return null;
}

function firstBoolean(record: RecordValue | null, keys: string[]): boolean {
  return Boolean(record && keys.some((key) => record[key] === true || record[key] === 1));
}

function findRows(value: unknown, depth = 0): unknown[] {
  if (Array.isArray(value)) return value;
  if (depth > 3) return [];

  const record = asRecord(value);
  if (!record) return [];

  for (const key of ["items", "comments", "results", "data"]) {
    const nested = record[key];
    if (Array.isArray(nested)) return nested;
    if (asRecord(nested)) {
      const rows = findRows(nested, depth + 1);
      if (rows.length) return rows;
    }
  }

  return [];
}

function findTotalCount(value: unknown): number | null {
  const root = asRecord(value);
  const data = asRecord(root?.data);
  const sources = [
    root,
    asRecord(root?.pagination),
    asRecord(root?.meta),
    data,
    asRecord(data?.pagination),
    asRecord(data?.meta),
  ];

  for (const source of sources) {
    for (const key of ["total", "total_count", "comments_count", "count"]) {
      const value = source?.[key];
      const parsed = typeof value === "number" ? value : Number(value);
      if (value !== undefined && value !== null && Number.isFinite(parsed)) {
        return Math.max(0, parsed);
      }
    }
  }

  return null;
}

function formatPostedAt(value: string | null): string {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function normalizeComment(value: unknown): Comment | null {
  const record = asRecord(value);
  if (!record) return null;

  const id = firstText(record, ["id", "comment_id"]);
  if (!id) return null;

  const author =
    asRecord(record.author) ||
    asRecord(record.user) ||
    asRecord(record.student) ||
    asRecord(record.profile);
  const permissions = asRecord(record.permissions);
  const role = firstText(author, ["role", "type"]);
  const replyRows = findRows(record.replies);
  const replies = replyRows
    .map(normalizeComment)
    .filter((reply): reply is Comment => reply !== null);

  return {
    id,
    authorName:
      firstText(record, ["author_name", "user_name", "name", "author"]) ||
      firstText(author, ["name", "full_name", "display_name", "username"]) ||
      "Learner",
    authorAvatarUrl:
      firstText(record, ["author_avatar_url", "avatar_url", "image_url"]) ||
      firstText(author, ["avatar_url", "avatar", "photo_url", "image_url"]) ||
      "",
    postedAt: formatPostedAt(
      firstText(record, ["created_at", "createdAt", "posted_at", "date"]),
    ),
    content:
      firstText(record, ["body", "content", "text", "comment"]) || "",
    isAdmin:
      firstBoolean(record, ["is_admin"]) ||
      firstBoolean(author, ["is_admin"]) ||
      role?.toLowerCase() === "admin",
    canDelete:
      firstBoolean(record, [
        "can_delete",
        "canDelete",
        "can_delete_comment",
        "is_mine",
        "is_own",
        "is_owner",
        "is_author",
      ]) ||
      firstBoolean(permissions, ["delete", "can_delete"]),
    replies,
  };
}

function parseCommentPage(value: unknown): CommentPage {
  const comments = findRows(value)
    .map(normalizeComment)
    .filter((comment): comment is Comment => comment !== null);

  return { comments, totalCount: findTotalCount(value) };
}

function responseMessage(payload: unknown): string | null {
  const record = asRecord(payload);
  return typeof record?.message === "string" ? record.message : null;
}

async function readResponse(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function removeComment(comments: Comment[], commentId: string): Comment[] {
  return comments
    .filter((comment) => comment.id !== commentId)
    .map((comment) => ({
      ...comment,
      replies: comment.replies ? removeComment(comment.replies, commentId) : [],
    }));
}

export function CommentsSection({ lectureId, totalCount: initialTotalCount }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [isLoading, setIsLoading] = useState(Boolean(lectureId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [deletingCommentIds, setDeletingCommentIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [error, setError] = useState<string | null>(null);

  const loadComments = useCallback(
    async (signal?: AbortSignal): Promise<boolean> => {
      if (!lectureId) return false;

      const response = await fetch(
        `/api/learning/lectures/${encodeURIComponent(lectureId)}/comments?per_page=10`,
        { cache: "no-store", signal },
      );
      const payload = await readResponse(response);
      const payloadRecord = asRecord(payload);

      if (!response.ok || payloadRecord?.success === false) {
        throw new Error(
          responseMessage(payload) || "Failed to load lecture comments.",
        );
      }

      const page = parseCommentPage(payloadRecord?.data ?? payload);
      setComments(page.comments);
      if (page.totalCount !== null) setTotalCount(page.totalCount);
      return page.totalCount !== null;
    },
    [lectureId],
  );

  useEffect(() => {
    if (!lectureId) {
      setComments([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    void loadComments(controller.signal)
      .catch((loadError: unknown) => {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(loadError, "Failed to load lecture comments."));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [lectureId, loadComments]);

  const submitComment = async (url: string, body: string): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const payload = await readResponse(response);
      const payloadRecord = asRecord(payload);

      if (!response.ok || payloadRecord?.success === false) {
        throw new Error(responseMessage(payload) || "Failed to post the comment.");
      }

      setReplyingToId(null);
      try {
        const responseIncludesTotal = await loadComments();
        if (!responseIncludesTotal) setTotalCount((count) => count + 1);
      } catch {
        setTotalCount((count) => count + 1);
        setError("Your comment was posted, but the list could not be refreshed.");
      }

      return true;
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Failed to post the comment."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const createComment = (body: string) => {
    if (!lectureId) return Promise.resolve(false);
    return submitComment(
      `/api/learning/lectures/${encodeURIComponent(lectureId)}/comments`,
      body,
    );
  };

  const createReply = (commentId: string, body: string) =>
    submitComment(
      `/api/learning/comments/${encodeURIComponent(commentId)}/replies`,
      body,
    );

  const deleteComment = async (commentId: string) => {
    setError(null);
    setDeletingCommentIds((current) => new Set(current).add(commentId));

    try {
      const response = await fetch(
        `/api/learning/comments/${encodeURIComponent(commentId)}`,
        { method: "DELETE" },
      );
      const payload = await readResponse(response);
      const payloadRecord = asRecord(payload);

      if (!response.ok || payloadRecord?.success === false) {
        throw new Error(responseMessage(payload) || "Failed to delete the comment.");
      }

      setComments((current) => removeComment(current, commentId));
      setTotalCount((count) => Math.max(0, count - 1));
      try {
        await loadComments();
      } catch {
        setError("The comment was deleted, but the list could not be refreshed.");
      }
    } catch (deleteError) {
      setError(getErrorMessage(deleteError, "Failed to delete the comment."));
    } finally {
      setDeletingCommentIds((current) => {
        const next = new Set(current);
        next.delete(commentId);
        return next;
      });
    }
  };

  return (
    <section className="w-full min-w-0 space-y-5 sm:max-w-[720px] sm:space-y-6">
      <SectionHeading title="Comments" count={totalCount} />
      <ReplyForm
        placeholder="Write a comment"
        buttonLabel="Post Comment"
        isSubmitting={isSubmitting}
        onSubmit={createComment}
      />

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}

      {isLoading ? (
        <p role="status" className="text-xs text-slate-500">Loading comments...</p>
      ) : comments.length > 0 ? (
        <ul className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              replyingToId={replyingToId}
              onToggleReply={(commentId) =>
                setReplyingToId((current) =>
                  current === commentId ? null : commentId,
                )
              }
              onSubmitReply={createReply}
              onDelete={(commentId) => void deleteComment(commentId)}
              isSubmitting={isSubmitting}
              deletingCommentIds={deletingCommentIds}
            />
          ))}
        </ul>
      ) : (
        <p className="text-xs text-slate-500">No comments to display.</p>
      )}
    </section>
  );
}
