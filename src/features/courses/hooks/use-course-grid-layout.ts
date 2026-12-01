"use client";

import { useEffect, useState } from "react";

const TABLET_QUERY = "(min-width: 640px)";
const DESKTOP_QUERY = "(min-width: 1024px)";

type Viewport = "mobile" | "tablet" | "desktop";

interface CourseGridLayout {
    /** Grid columns used at the `lg` breakpoint. */
    columns: 3 | 4;
    /** Number of courses that fills exactly two grid rows. */
    pageSize: number;
    isDesktop: boolean;
}

/**
 * Keeps the catalog at exactly two rows per page at every breakpoint:
 * 1 column on phones, 2 on tablets, and 3/4 on desktop depending on
 * whether the filter sidebar is open.
 */
export default function useCourseGridLayout(
    filtersOpen: boolean,
): CourseGridLayout {
    const [viewport, setViewport] = useState<Viewport>("desktop");
    const [isDesktop, setIsDesktop] = useState(false);

    useEffect(() => {
        const desktopQuery = window.matchMedia(DESKTOP_QUERY);
        const tabletQuery = window.matchMedia(TABLET_QUERY);

        const updateViewport = () => {
            const desktop = desktopQuery.matches;
            setIsDesktop(desktop);
            setViewport(
                desktop
                    ? "desktop"
                    : tabletQuery.matches
                      ? "tablet"
                      : "mobile",
            );
        };

        updateViewport();
        desktopQuery.addEventListener("change", updateViewport);
        tabletQuery.addEventListener("change", updateViewport);

        return () => {
            desktopQuery.removeEventListener("change", updateViewport);
            tabletQuery.removeEventListener("change", updateViewport);
        };
    }, []);

    const columns: 3 | 4 = filtersOpen ? 3 : 4;
    const pageSize =
        viewport === "desktop"
            ? columns * 2
            : viewport === "tablet"
              ? 4
              : 2;

    return { columns, pageSize, isDesktop };
}
