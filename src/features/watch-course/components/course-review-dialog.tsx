"use client";

import { useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CourseReview {
  rating: number;
  comment: string;
}

type RecordValue = Record<string, unknown>;

function asRecord(value: unknown): RecordValue | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as RecordValue)
    : null;
}

function parseCourseReview(value: unknown, depth = 0): CourseReview | null {
  if (depth > 3) return null;
  const record = asRecord(value);
  if (!record) return null;

  const rating = Number(record.rating);
  const commentValue =
    record.comment ??
    record.body ??
    record.review_text ??
    (typeof record.review === "string" ? record.review : undefined);
  if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
    return {
      rating,
      comment: typeof commentValue === "string" ? commentValue : "",
    };
  }

  for (const key of ["review", "my_review", "course_review", "data", "item"]) {
    const nested = parseCourseReview(record[key], depth + 1);
    if (nested) return nested;
  }

  return null;
}

function getMessage(payload: unknown): string | null {
  const record = asRecord(payload);
  return typeof record?.message === "string" ? record.message : null;
}

async function readResponse(response: Response): Promise<unknown> {
  return response.json().catch(() => null);
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function CourseReviewDialog({ courseSlug }: { courseSlug: string }) {
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState<CourseReview | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endpoint = `/api/learning/courses/${encodeURIComponent(courseSlug)}/review`;

  const loadReview = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const payload = await readResponse(response);
      const record = asRecord(payload);

      if (response.status === 404) {
        setReview(null);
        setRating(0);
        setComment("");
        return;
      }

      if (!response.ok || record?.success === false) {
        throw new Error(getMessage(payload) || "Failed to load your review.");
      }

      const currentReview = parseCourseReview(record?.data ?? payload);
      setReview(currentReview);
      setRating(currentReview?.rating ?? 0);
      setComment(currentReview?.comment ?? "");
    } catch (loadError) {
      setError(errorMessage(loadError, "Failed to load your review."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) void loadReview();
    else setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating < 1 || rating > 5 || !comment.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      const payload = await readResponse(response);
      const record = asRecord(payload);

      if (!response.ok || record?.success === false) {
        throw new Error(getMessage(payload) || "Failed to save your review.");
      }

      setReview(parseCourseReview(record?.data ?? payload) || {
        rating,
        comment: comment.trim(),
      });
      setOpen(false);
    } catch (submitError) {
      setError(errorMessage(submitError, "Failed to save your review."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!review || isDeleting) return;

    setIsDeleting(true);
    setError(null);
    try {
      const response = await fetch(endpoint, { method: "DELETE" });
      const payload = await readResponse(response);
      const record = asRecord(payload);

      if (!response.ok || record?.success === false) {
        throw new Error(getMessage(payload) || "Failed to delete your review.");
      }

      setReview(null);
      setRating(0);
      setComment("");
      setOpen(false);
    } catch (deleteError) {
      setError(errorMessage(deleteError, "Failed to delete your review."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => handleOpenChange(true)}
        className="w-full rounded-sm border-0 bg-white px-3 text-xs font-medium text-orange-500 shadow-none hover:bg-orange-50 hover:text-orange-500 sm:w-auto sm:px-5"
      >
        Write A Review
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent>
          <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5">
            <DialogHeader>
              <DialogTitle>{review ? "Edit your review" : "Write a review"}</DialogTitle>
              <DialogDescription>
                Rate this course and share what you think.
              </DialogDescription>
            </DialogHeader>

            {isLoading ? (
              <p role="status" className="text-sm text-slate-500">Loading your review...</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-900">Your rating</p>
                  <div className="flex items-center gap-1" role="radiogroup" aria-label="Course rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                        disabled={isSubmitting || isDeleting}
                        onClick={() => setRating(value)}
                        className="rounded-sm p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                      >
                        <Star
                          className={`size-6 ${value <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="course-review-comment" className="text-sm font-medium text-slate-900">
                    Your review
                  </label>
                  <Textarea
                    id="course-review-comment"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Share your experience with this course"
                    rows={4}
                    maxLength={2000}
                    disabled={isSubmitting || isDeleting}
                  />
                </div>
              </div>
            )}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

            <DialogFooter>
              {review && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => void handleDelete()}
                  disabled={isLoading || isSubmitting || isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete review"}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting || isDeleting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  isLoading || isSubmitting || isDeleting || rating < 1 || !comment.trim()
                }
                className="bg-orange-500 text-white hover:bg-orange-600"
              >
                {isSubmitting ? "Saving..." : review ? "Update review" : "Submit review"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
