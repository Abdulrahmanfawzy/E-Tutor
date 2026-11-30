"use client";

import { useEffect, useState } from "react";
import { Upload, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Card, CardTitle, Field, TextInput, SaveButton } from "@/components/ui/form";
import { getStudentProfile, updateStudentProfile } from "./api";
import type { StudentProfile } from "./types";

export default function StudentSettings() {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const ts = useTranslations("socialProfile");

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    phone: "",
    headline: "",
    bio: "",
    website: "",
    linkedin: "",
    twitter: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const fillForm = (p: StudentProfile) =>
    setForm({
      first_name: p.first_name ?? "",
      last_name: p.last_name ?? "",
      username: p.username ?? "",
      phone: p.phone ?? "",
      headline: p.headline ?? "",
      bio: p.bio ?? "",
      website: p.website ?? "",
      linkedin: p.socials?.linkedin ?? "",
      twitter: p.socials?.twitter ?? "",
    });

  useEffect(() => {
    let cancelled = false;
    getStudentProfile()
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        fillForm(p);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSaved(false);
      setForm((f) => ({ ...f, [key]: e.target.value }));
    };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const fd = new FormData();
      fd.append("first_name", form.first_name);
      fd.append("last_name", form.last_name);
      fd.append("username", form.username);
      if (form.headline) fd.append("headline", form.headline);
      if (form.bio) fd.append("bio", form.bio);
      if (form.phone) fd.append("phone", form.phone);
      if (form.website) fd.append("website", form.website);
      fd.append("socials[linkedin]", form.linkedin);
      fd.append("socials[twitter]", form.twitter);
      if (avatarFile) fd.append("avatar", avatarFile);

      const updated = await updateStudentProfile(fd);
      setProfile(updated);
      fillForm(updated);
      setAvatarFile(null);
      setPreview(null);
      setSaved(true);
      toast.success(t("changesSaved"));
    } catch (err) {
      const message = (err as Error).message;
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const photo = preview ?? profile?.avatar_url ?? null;

  if (loading) return <Card>{tc("loading")}</Card>;

  return (
    <Card>
      <CardTitle>{t("accountSettings")}</CardTitle>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Photo upload (first, centered) */}
        <div className="mx-auto w-full max-w-[260px]">
          <div className="relative aspect-square overflow-hidden rounded-full bg-[#E9EAF0]">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={t("profilePhoto")} className="h-full w-full object-cover" />
            ) : (
              <User className="absolute inset-0 m-auto text-[#8C94A3]" size={64} />
            )}
            <label className="absolute inset-x-0 bottom-0 flex cursor-pointer items-center justify-center gap-2 bg-black/60 py-2 text-xs text-white">
              <Upload size={14} /> {t("uploadPhoto")}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setSaved(false);
                  setAvatarFile(file);
                  setPreview(URL.createObjectURL(file));
                }}
              />
            </label>
          </div>
          <p className="mt-3 text-center text-[11px] text-[#6E7485]">{t("imageHint")}</p>
        </div>

        <div className="flex-1 space-y-4">
          <Field label={t("fullName")}>
            <div className="grid grid-cols-2 gap-4">
              <TextInput
                placeholder={t("firstName")}
                value={form.first_name}
                onChange={set("first_name")}
              />
              <TextInput
                placeholder={t("lastName")}
                value={form.last_name}
                onChange={set("last_name")}
              />
            </div>
          </Field>

          <Field label={t("username")}>
            <div dir="ltr">
              <TextInput
                placeholder={ts("usernamePlaceholder")}
                value={form.username}
                onChange={set("username")}
              />
            </div>
          </Field>

          <Field label={t("phoneNumber")}>
            <div dir="ltr">
              <TextInput
                type="tel"
                placeholder={t("phonePlaceholder")}
                value={form.phone}
                onChange={set("phone")}
              />
            </div>
          </Field>

          <Field label={t("title")} hint={`${form.headline.length}/50`}>
            <TextInput
              maxLength={50}
              value={form.headline}
              onChange={set("headline")}
              placeholder={t("titlePlaceholder")}
            />
          </Field>

          <Field label={t("biography")}>
            <textarea
              rows={5}
              value={form.bio}
              onChange={set("bio")}
              placeholder={t("biographyPlaceholder")}
              className="w-full resize-none border border-[#E9EAF0] p-4 text-sm outline-none placeholder:text-[#8C94A3] focus:border-[#FF6636]"
            />
          </Field>

          <Field label={ts("personalWebsite")}>
            <div dir="ltr">
              <TextInput
                placeholder={ts("websitePlaceholder")}
                value={form.website}
                onChange={set("website")}
              />
            </div>
          </Field>

          <Field label={ts("linkedin")}>
            <div dir="ltr">
              <TextInput
                placeholder={ts("usernamePlaceholder")}
                value={form.linkedin}
                onChange={set("linkedin")}
              />
            </div>
          </Field>

          <Field label={ts("twitter")}>
            <div dir="ltr">
              <TextInput
                placeholder={ts("usernamePlaceholder")}
                value={form.twitter}
                onChange={set("twitter")}
              />
            </div>
          </Field>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {saved && <p className="text-sm text-green-600">{t("changesSaved")}</p>}

          <div className="flex items-center gap-4">
            <SaveButton>{saving ? t("saving") : t("saveChanges")}</SaveButton>
          </div>
        </div>
      </form>
    </Card>
  );
}