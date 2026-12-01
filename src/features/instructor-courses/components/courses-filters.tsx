"use client";

import SearchInput from "@/components/common/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslations } from "next-intl";

interface CoursesFiltersProps {
  onSearchChange: (value: string) => void;
}

export default function CoursesFilters(
{
  onSearchChange,
}: CoursesFiltersProps
) {
  const t = useTranslations("instructorCourses");

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="min-w-60 flex-1">
        <p className="mb-2 text-label-sm text-gray-500">&nbsp;</p>
        <SearchInput 
        placeholder={t("searchPlaceholder")} 
        className="max-w-none" 
         onChange={onSearchChange}
        />
      </div>

    
     
    </div>
  );
}