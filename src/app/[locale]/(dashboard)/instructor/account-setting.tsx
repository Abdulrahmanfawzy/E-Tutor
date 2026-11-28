"use client";

import { useEffect, useState } from "react";
import { Upload, User } from "lucide-react";
import { useTranslations } from "next-intl"; // t
import { Card, CardTitle, Field, TextInput, SaveButton, DeleteButton } from "@/components/ui/form";
import DeleteAccountModal from "./settings/delete-account-modal";
import { getProfile, Profile, updateProfile } from "./settings/profile";

export default function AccountSettings() {
  const t = useTranslations("settings"); // t
  const tc = useTranslations("common"); // t (for "Loading...")

  const [profile, setProfile] = useState<Profile | null>(null);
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
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);

  const fillForm = (p: Profile) =>
    setForm({
      first_name: p.first_name ?? "",
      last_name: p.last_name ?? "",
      username: p.username ?? "",
      phone: p.phone ?? "",
      headline: p.headline ?? "",
      bio: p.bio ?? "",
    });

  useEffect(() => {
    getProfile()
      .then((p) => {
        setProfile(p);
        fillForm(p);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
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
      const updated = await updateProfile({ ...form, avatar: avatarFile });
      setProfile(updated);
      fillForm(updated);
      setAvatarFile(null);
      setPreview(null);
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const photo = preview ?? profile?.avatar_url ?? null;

  if (loading) return <Card>{tc("loading")}</Card>; // t

  return (
    <Card>
      <CardTitle>{t("accountSettings")}</CardTitle> {/* t */}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-4">
          <Field label={t("fullName")}> {/* t */}
            <div className="grid grid-cols-2 gap-4">
              <TextInput placeholder={t("firstName")} value={form.first_name} onChange={set("first_name")} /> {/* t */}
              <TextInput placeholder={t("lastName")} value={form.last_name} onChange={set("last_name")} /> {/* t */}
            </div>
          </Field>

          <Field label={t("username")}> {/* t */}
            <div dir="ltr"> {/* keeps English username left-aligned in Arabic */}
              <TextInput
                placeholder={t("usernamePlaceholder")} // t
                value={form.username}
                onChange={set("username")}
              />
            </div>
          </Field>

          <Field label={t("phoneNumber")}> {/* t */}
            <div dir="ltr"> {/* keeps +20 in front of the number in Arabic */}
              <TextInput
                type="tel"
                placeholder={t("phonePlaceholder")} // t
                icon={<span className="text-sm">+20</span>}
                value={form.phone}
                onChange={set("phone")}
              />
            </div>
          </Field>

          <Field label={t("title")} hint={`${form.headline.length}/50`}> {/* t */}
            <TextInput
              maxLength={50}
              value={form.headline}
              onChange={set("headline")}
              placeholder={t("titlePlaceholder")} // t
            />
          </Field>

          <Field label={t("biography")}> {/* t */}
            <textarea
              rows={5}
              value={form.bio}
              onChange={set("bio")}
              placeholder={t("biographyPlaceholder")} // t
              className="w-full resize-none border border-[#E9EAF0] p-4 text-sm outline-none placeholder:text-[#8C94A3] focus:border-[#FF6636]"
            />
          </Field>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {saved && <p className="text-sm text-green-600">{t("changesSaved")}</p>} {/* t */}

          <div className="flex items-center gap-4">
            <SaveButton>{t("saveChanges")}</SaveButton> {/* t */}
            <DeleteButton onClick={() => setShowDelete(true)}>{t("deleteAccount")}</DeleteButton> {/* t */}
          </div>
        </div>

        {/* Photo upload */}
        <div className="w-full lg:w-[260px]">
          <div className="relative aspect-square overflow-hidden bg-[#E9EAF0]">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={t("profilePhoto")} className="h-full w-full object-cover" /> // t
            ) : (
              <User className="absolute inset-0 m-auto text-[#8C94A3]" size={64} />
            )}
            <label className="absolute inset-x-0 bottom-0 flex cursor-pointer items-center justify-center gap-2 bg-black/60 py-2 text-xs text-white">
              <Upload size={14} /> {t("uploadPhoto")} {/* t */}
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
          <p className="mt-3 text-center text-[11px] text-[#6E7485]">{t("imageHint")}</p> {/* t */}
        </div>
      </form>

      <DeleteAccountModal open={showDelete} onClose={() => setShowDelete(false)} />
    </Card>
  );
}