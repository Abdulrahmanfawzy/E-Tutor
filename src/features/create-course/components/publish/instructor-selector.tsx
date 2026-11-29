"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

import type { CourseInstructor } from "../../types/course-api.types";

const MAX_CO_INSTRUCTORS = 4;

interface InstructorSelectorProps {
  instructors: CourseInstructor[];
  hasCourse: boolean;
  isLoading: boolean;
  isError: boolean;
  isAdding: boolean;
  isRemoving: boolean;
  onAdd: (username: string) => void;
  onRemove: (instructorId: number) => void;
}

export default function InstructorSelector({
  instructors,
  hasCourse,
  isLoading,
  isError,
  isAdding,
  isRemoving,
  onAdd,
  onRemove,
}: InstructorSelectorProps) {
  const t = useTranslations("createCourse");
  const [search, setSearch] = useState("");

  const normalizedUsername = search.trim().replace(/^@/, "");

  const assignedUsernames = useMemo(
    () =>
      new Set(
        instructors.map((instructor) => instructor.username.toLowerCase()),
      ),
    [instructors],
  );

  const alreadyAssigned = normalizedUsername
    ? assignedUsernames.has(normalizedUsername.toLowerCase())
    : false;

  const coInstructorCount = instructors.filter(
    (instructor) => instructor.role !== "owner",
  ).length;

  const addDisabled =
    !normalizedUsername ||
    alreadyAssigned ||
    coInstructorCount >= MAX_CO_INSTRUCTORS ||
    isAdding;

  return (
    <section aria-labelledby="instructors-heading">
      <h2
        id="instructors-heading"
        className="mb-6 text-lg font-medium text-gray-900"
      >
        {t("publish.instructorsTitle", {
          count: String(instructors.length).padStart(2, "0"),
        })}
      </h2>

      <div className="relative w-full max-w-152">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-gray-900"
        />

        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("publish.searchPlaceholder")}
          aria-label={t("publish.searchAriaLabel")}
          className="h-12 rounded-none border-gray-100 bg-white pl-13 pr-4 text-sm placeholder:text-gray-500 focus-visible:border-orange-400"
        />

        {search.trim() && (
          <div className="absolute inset-x-0 top-full z-20 mt-1 border border-gray-100 bg-white shadow-lg">
            {isLoading ? (
              <p className="px-4 py-3 text-sm text-gray-500">
                {t("publish.loadingInstructors")}
              </p>
            ) : !hasCourse ? (
              <p className="px-4 py-3 text-sm text-gray-500">
                {t("publish.courseRequired")}
              </p>
            ) : isError ? (
              <p role="alert" className="px-4 py-3 text-sm text-red-500">
                {t("publish.failedToLoadInstructors")}
              </p>
            ) : alreadyAssigned ? (
              <p className="px-4 py-3 text-sm text-gray-500">
                {t("publish.alreadyAssigned")}
              </p>
            ) : coInstructorCount >= MAX_CO_INSTRUCTORS ? (
              <p className="px-4 py-3 text-sm text-gray-500">
                {t("publish.maxCoInstructors")}
              </p>
            ) : (
              <button
                type="button"
                disabled={addDisabled}
                onClick={() => {
                  onAdd(normalizedUsername);
                  setSearch("");
                }}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm text-gray-900 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="min-w-0 truncate">
                  {t("publish.addInstructorAction")} @{normalizedUsername}
                </span>
                <span className="shrink-0 text-xs text-gray-500">
                  {isAdding ? t("publish.addingInstructor") : "＋"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid max-w-162 grid-cols-1 gap-6 sm:grid-cols-2">
        {isLoading ? (
          <p className="text-sm text-gray-500">
            {t("publish.loadingInstructors")}
          </p>
        ) : !hasCourse ? (
          <p className="text-sm text-gray-500">{t("publish.courseRequired")}</p>
        ) : isError ? (
          <p role="alert" className="text-sm text-red-500">
            {t("publish.failedToLoadInstructors")}
          </p>
        ) : instructors.length === 0 ? (
          <p className="text-sm text-gray-500">{t("publish.noInstructors")}</p>
        ) : (
          instructors.map((instructor) => {
            const isOwner = instructor.role === "owner";

            return (
              <article
                key={instructor.id}
                className="flex h-20 min-w-0 items-center gap-3 bg-gray-50 px-4"
              >
                <Avatar className="size-12 shrink-0">
                  <AvatarImage
                    src={instructor.avatar_url ?? undefined}
                    alt={instructor.name || instructor.username}
                  />
                  <AvatarFallback>
                    {(instructor.name || instructor.username)
                      .slice(0, 2)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {instructor.name || instructor.username}
                  </p>
                  <p className="mt-1 truncate text-sm text-gray-600">
                    {instructor.headline || `@${instructor.username}`}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isOwner
                      ? t("publish.ownerRole")
                      : t("publish.coInstructorRole")}
                  </p>
                </div>

                {!isOwner && (
                  <button
                    type="button"
                    disabled={isRemoving}
                    onClick={() => onRemove(instructor.id)}
                    aria-label={t("common.removeNamed", {
                      name: instructor.name || instructor.username,
                    })}
                    className="flex size-8 shrink-0 items-center justify-center text-gray-600 transition-colors hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X className="size-5" />
                  </button>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
