import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";

import arMessages from "@/messages/ar.json";
import enMessages from "@/messages/en.json";

import instructorApplicationAr from "@/messages/instructor-application/ar.json";
import instructorApplicationEn from "@/messages/instructor-application/en.json";

import { routing } from "./routing";

const messages = {
  en: enMessages,
  ar: arMessages,
};

const instructorApplicationMessages = {
  en: instructorApplicationEn,
  ar: instructorApplicationAr,
};

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const segmentLocale = await rootParams.locale();

    if (!hasLocale(routing.locales, segmentLocale)) {
      notFound();
    }

    locale = segmentLocale;
  }

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return {
    locale,
    messages: {
      ...messages[locale],

      instructor: {
        ...messages[locale].instructor,
        application: instructorApplicationMessages[locale],
      },
    },
  };
});
