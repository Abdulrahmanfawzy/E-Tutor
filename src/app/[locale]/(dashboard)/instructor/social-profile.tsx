"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl"; // t
import { Card, CardTitle, Field, TextInput, SaveButton } from "@/components/ui/form";
import { FiGlobe } from "react-icons/fi";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter, FaWhatsapp, FaYoutube } from "react-icons/fa";

const ICON_COLOR = "#FF6636";

// keys match the "socialProfile" section in en.json / ar.json
const socials: {
  key: "facebook" | "instagram" | "linkedin" | "twitter" | "whatsapp" | "youtube"; // t
  icon: ReactNode;
  placeholder: "usernamePlaceholder" | "phonePlaceholder"; // t
}[] = [
  { key: "facebook", icon: <FaFacebookF size={16} color={ICON_COLOR} />, placeholder: "usernamePlaceholder" },
  { key: "instagram", icon: <FaInstagram size={16} color={ICON_COLOR} />, placeholder: "usernamePlaceholder" },
  { key: "linkedin", icon: <FaLinkedinIn size={16} color={ICON_COLOR} />, placeholder: "usernamePlaceholder" },
  { key: "twitter", icon: <FaTwitter size={16} color={ICON_COLOR} />, placeholder: "usernamePlaceholder" },
  { key: "whatsapp", icon: <FaWhatsapp size={16} color={ICON_COLOR} />, placeholder: "phonePlaceholder" },
  { key: "youtube", icon: <FaYoutube size={16} color={ICON_COLOR} />, placeholder: "usernamePlaceholder" },
];

export default function SocialProfile() {
  const t = useTranslations("socialProfile"); // t

  return (
    <Card>
      <CardTitle>{t("title")}</CardTitle> {/* t */}
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <Field label={t("personalWebsite")}> {/* t */}
          <div dir="ltr"> {/* URL stays left-to-right in Arabic */}
            <TextInput
              icon={<FiGlobe size={16} color={ICON_COLOR} />}
              placeholder={t("websitePlaceholder")} // t
            />
          </div>
        </Field>

        <div className="grid gap-4 md:grid-cols-3">
          {socials.map(({ key, icon, placeholder }) => (
            <Field key={key} label={t(key)}> {/* t */}
              <div dir="ltr">
                <TextInput icon={icon} placeholder={t(placeholder)} /> {/* t */}
              </div>
            </Field>
          ))}
        </div>

        <SaveButton>{t("saveChanges")}</SaveButton> {/* t */}
      </form>
    </Card>
  );
}