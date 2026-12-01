"use client";

import CustomPagination from "@/components/common/custom-pagination";
import { useRouter } from "@/i18n/navigation";

interface InstructorsPaginationProps {
  currentPage: number;
  totalPages: number;
}

export function InstructorsPagination({
  currentPage,
  totalPages,
}: InstructorsPaginationProps) {
  const router = useRouter();

  return (
    <CustomPagination
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={(page) => router.push(`/student/teachers?page=${page}`)}
    />
  );
}
