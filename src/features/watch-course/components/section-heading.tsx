import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  count?: number;
  action?: ReactNode;
}

export function SectionHeading({ title, count, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="min-w-0 text-lg font-semibold text-slate-900 sm:text-xl">
        {title}
        {count !== undefined && (
          <span className="ml-1.5 font-normal text-slate-700">({String(count).padStart(2, "0")})</span>
        )}
      </h3>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
