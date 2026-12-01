
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";

import CourseSearchInput from "@/components/common/course-search-input";
import CourseEmptyState from "@/components/common/course-empty-state";
import CustomPagination from "@/components/common/custom-pagination";
import DashboardCourseCard, {
  DashboardCourse,
} from "@/components/common/dashboard-course-card/dashboard-course-card";
import LoadingSkeleton from "@/components/common/loading-skeleton";
import ErrorState from "@/components/common/error-state";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { getStudentCourses } from "../api/get-student-courses";

export default function StudentCoursesList() {
  const t = useTranslations("studentCourses");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"latest" | "oldest" | "progress">("latest");
  const [status, setStatus] = useState<
    "all" | "in_progress" | "completed"
  >("all");
  const [teacher, setTeacher] = useState("all");
  const [page, setPage] = useState(1);

  // Fetch courses
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["student-courses", search, sort, status, teacher, page],
    queryFn: () =>
      getStudentCourses({
        search,
        sort,
        status,
        instructor_id:
          teacher === "all" ? undefined : Number(teacher),
        per_page: 8,
        page,
      }),
  });

  // Map API response
  const courses: DashboardCourse[] = (data?.data.data ?? []).map(
    (enrollment) => ({
      id: String(enrollment.course.id),
      slug: enrollment.course.slug,
      title: enrollment.course.title,
      instructor: enrollment.course.instructor.name,
      instructorId: enrollment.course.instructor.id,
      image: enrollment.course.thumbnail_url,
      progress: enrollment.progress_percent,
      currentLecture: enrollment.current_lecture?.title,
      completed: enrollment.completed,
    })
  );

  // Get teachers from current response
  const teachers = useMemo(
    () =>
      Array.from(
        new Map(
          (data?.data.data ?? []).map((item) => [
            item.course.instructor.id,
            {
              id: item.course.instructor.id,
              name: item.course.instructor.name,
            },
          ])
        ).values()
      ),
    [data]
  );

  const totalPages = data?.data.meta.last_page ?? 1;

  // Reset page when filters change
  const reset = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setPage(1);
  };

  const clearAll = () => {
    setSearch("");
    setStatus("all");
    setTeacher("all");
    setSort("latest");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-lg font-semibold">
        {t("title", { count: data?.data.meta.total ?? 0 })}
      </h2>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4">
        {/* Search */}
        <div className="flex min-w-60 flex-1 flex-col gap-2">
          <p className="text-xs text-gray-500">
            {t("filters.search")}
          </p>

          <CourseSearchInput
            value={search}
            onChange={reset(setSearch)}
            placeholder={t("filters.searchPlaceholder")}
          />
        </div>

        {/* Sort */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-gray-500">
            {t("filters.sortBy")}
          </p>

          <Select
            value={sort}
            onValueChange={(value) => {
              if (
                value === "latest" ||
                value === "oldest" ||
                value === "progress"
              ) {
                reset(setSort)(value);
              }
            }}
          >
            <SelectTrigger className="h-10  data-[size=default]:h-10 w-40">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="latest">
                {t("sort.latest")}
              </SelectItem>

              <SelectItem value="oldest">
                {t("sort.oldest")}
              </SelectItem>

              <SelectItem value="progress">
                {t("sort.progress")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-gray-500">
            {t("filters.status")}
          </p>

          <Select
            value={status}
            onValueChange={(value) => {
              if (
                value === "all" ||
                value === "in_progress" ||
                value === "completed"
              ) {
                reset(setStatus)(value);
              }
            }}
          >
            <SelectTrigger className="h-10 data-[size=default]:h-10 w-40">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                {t("status.all")}
              </SelectItem>

              <SelectItem value="in_progress">
                {t("status.inProgress")}
              </SelectItem>

              <SelectItem value="completed">
                {t("status.completed")}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Teacher */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-gray-500">
            {t("filters.teacher")}
          </p>

          <Select
            value={teacher}
            onValueChange={(value) =>
              reset(setTeacher)(value ?? "all")
            }
          >
            <SelectTrigger className="h-10  data-[size=default]:h-10 w-44">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">
                {t("teacher.all")}
              </SelectItem>

              {teachers.map((item) => (
                <SelectItem
                  key={item.id}
                  value={String(item.id)}
                >
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Courses */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : courses.length === 0 ? (
        <CourseEmptyState onClear={clearAll} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((course) => (
            <DashboardCourseCard
              key={course.id}
              course={course}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && !isError && courses.length > 0 && (
        <CustomPagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
