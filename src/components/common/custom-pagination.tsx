"use client";

import { useTranslations } from "next-intl";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface CustomPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

type PageItem = number | "ellipsis";

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const current = Math.min(Math.max(currentPage, 1), totalPages);
  const start = Math.max(2, Math.min(current - 1, totalPages - 4));
  const end = Math.min(totalPages - 1, Math.max(current + 1, 5));
  const items: PageItem[] = [1];

  if (start > 2) {
    items.push("ellipsis");
  }

  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }

  if (end < totalPages - 1) {
    items.push("ellipsis");
  }

  items.push(totalPages);

  return items;
}

export default function CustomPagination({
  currentPage,
  totalPages,
  onPageChange,
}: CustomPaginationProps) {
  const t = useTranslations("courseListing");

  if (totalPages <= 1) return null;

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange(page);
  };

  return (
    <Pagination aria-label={t("paginationLabel")}>
      <PaginationContent className="flex-wrap justify-center gap-1 sm:gap-2">
        <PaginationItem>
          <PaginationPrevious
            href="#"
            aria-label={t("previousPage")}
            aria-disabled={isFirstPage}
            onClick={(event) => {
              event.preventDefault();
              handlePageChange(currentPage - 1);
            }}
            className={`h-8 w-8 items-center justify-center! rounded-full border-0 p-0 text-[#FF6636] hover:bg-orange-50 hover:text-[#FF6636] rtl:[&>svg]:rotate-180 [&>span]:hidden ${
              isFirstPage ? "pointer-events-none opacity-40" : ""
            }`}
          />
        </PaginationItem>

        {getPageItems(currentPage, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis className="text-gray-400" />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href="#"
                isActive={currentPage === item}
                aria-label={t("goToPage", { page: item })}
                onClick={(event) => {
                  event.preventDefault();
                  handlePageChange(item);
                }}
                className={`
                  h-8 w-8 rounded-full p-0 text-xs font-medium
                  transition-colors
                  ${
                    currentPage === item
                      ? "border-[#FF6636] bg-[#FF6636] text-white hover:bg-[#FF6636] hover:text-white"
                      : "border-transparent bg-transparent text-[#1D2026] hover:bg-orange-50 hover:text-[#FF6636]"
                  }
                `}
              >
                {String(item).padStart(2, "0")}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            href="#"
            aria-label={t("nextPage")}
            aria-disabled={isLastPage}
            onClick={(event) => {
              event.preventDefault();
              handlePageChange(currentPage + 1);
            }}
            className={`h-8 w-8 items-center justify-center rounded-full border-0 bg-[#FFF0EB] p-0 text-[#FF6636] hover:bg-[#FFE0D5] hover:text-[#FF6636] rtl:[&>svg]:rotate-180 [&>span]:hidden ${
              isLastPage ? "pointer-events-none opacity-40" : ""
            }`}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
