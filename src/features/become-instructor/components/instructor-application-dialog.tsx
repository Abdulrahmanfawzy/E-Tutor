"use client";

import { createContext, useCallback, useContext, useState } from "react";

import type { ComponentProps, ReactNode } from "react";

import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { InstructorApplicationForm } from "./instructor-application-form";

interface InstructorApplicationContextValue {
  openDialog: () => void;
}

const InstructorApplicationContext =
  createContext<InstructorApplicationContextValue | null>(null);

interface InstructorApplicationProviderProps {
  children: ReactNode;
}

export function InstructorApplicationProvider({
  children,
}: InstructorApplicationProviderProps) {
  const [open, setOpen] = useState(false);

  const t = useTranslations("instructor.application");
  const locale = useLocale();

  const openDialog = useCallback(() => {
    setOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <InstructorApplicationContext.Provider value={{ openDialog }}>
      {children}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          dir={locale === "ar" ? "rtl" : "ltr"}
          className="
            left-1/2
            right-auto
            start-auto
            flex
            max-h-[calc(100dvh-2rem)]
            w-[calc(100%-2rem)]
            max-w-2xl
            -translate-x-1/2
            -translate-y-1/2
            flex-col
            gap-0
            overflow-hidden
            p-0
            sm:max-w-2xl
          "
        >
          <DialogHeader className="shrink-0 border-b px-6 py-5">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              {t("title")}
            </DialogTitle>

            <DialogDescription className="text-sm leading-6 text-gray-600">
              {t("description")}
            </DialogDescription>
          </DialogHeader>

          <InstructorApplicationForm onCancel={closeDialog} />
        </DialogContent>
      </Dialog>
    </InstructorApplicationContext.Provider>
  );
}

export function InstructorApplicationTrigger(
  props: ComponentProps<typeof Button>,
) {
  const context = useContext(InstructorApplicationContext);

  if (!context) {
    throw new Error(
      "InstructorApplicationTrigger must be used inside InstructorApplicationProvider.",
    );
  }

  const { children, onClick, ...buttonProps } = props;

  return (
    <Button
      {...buttonProps}
      onClick={(event) => {
        onClick?.(event);
        context.openDialog();
      }}
    >
      {children}
    </Button>
  );
}
