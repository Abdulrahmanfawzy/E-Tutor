"use client";

import type { ReactNode } from "react";
import { Card, CardTitle, Field, TextInput, SaveButton } from "@/components/ui/form";
import { FiGlobe } from "react-icons/fi";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter, FaWhatsapp, FaYoutube } from "react-icons/fa";

const ICON_COLOR = "#FF6636";

const socials: { label: string; icon: ReactNode; placeholder: string }[] = [
  { label: "Facebook", icon: <FaFacebookF size={16} color={ICON_COLOR} />, placeholder: "Username" },
  { label: "Instagram", icon: <FaInstagram size={16} color={ICON_COLOR} />, placeholder: "Username" },
  { label: "LinkedIn", icon: <FaLinkedinIn size={16} color={ICON_COLOR} />, placeholder: "Username" },
  { label: "Twitter", icon: <FaTwitter size={16} color={ICON_COLOR} />, placeholder: "Username" },
  { label: "Whatsapp", icon: <FaWhatsapp size={16} color={ICON_COLOR} />, placeholder: "Phone number" },
  { label: "Youtube", icon: <FaYoutube size={16} color={ICON_COLOR} />, placeholder: "Username" },
];

export default function SocialProfile() {
  return (
    <Card>
      <CardTitle>Social Profile</CardTitle>
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        <Field label="Personal Website">
          <TextInput
            icon={<FiGlobe size={16} color={ICON_COLOR} />}
            placeholder="Personal website or portfolio url..."
          />
        </Field>

        <div className="grid gap-4 md:grid-cols-3">
          {socials.map(({ label, icon, placeholder }) => (
            <Field key={label} label={label}>
              <TextInput icon={icon} placeholder={placeholder} />
            </Field>
          ))}
        </div>

        <SaveButton />
      </form>
    </Card>
  );
}