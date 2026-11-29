import { useTranslations } from "next-intl";
import {
  HeartPulse,
  GraduationCap,
  Plane,
  Handshake,
  Trophy,
  Laptop,
  Users,
  Bus,
  type LucideIcon,
} from "lucide-react";

type Perk = { key: string; Icon: LucideIcon; bg: string; color: string };

// Order matches your design: row 1 then row 2
const PERKS: Perk[] = [
  { key: "heartbeat", Icon: HeartPulse, bg: "bg-orange-50", color: "text-orange-400" },
  { key: "graduation-cap", Icon: GraduationCap, bg: "bg-green-50", color: "text-green-500" },
  { key: "airplane", Icon: Plane, bg: "bg-indigo-50", color: "text-indigo-500" },
  { key: "handshake", Icon: Handshake, bg: "bg-red-50", color: "text-red-400" },
  { key: "trophy", Icon: Trophy, bg: "bg-orange-50", color: "text-orange-400" },
  { key: "laptop", Icon: Laptop, bg: "bg-green-50", color: "text-green-500" },
  { key: "users", Icon: Users, bg: "bg-indigo-50", color: "text-indigo-500" },
  { key: "bus", Icon: Bus, bg: "bg-red-50", color: "text-red-400" },
];

export default function Perks() {
  const t = useTranslations("career.perks");

  return (
    <section className="bg-white">
      <div className="container py-16 px-20">
        <h2 className="text-center text-heading-6 text-gray-900">{t("title")}</h2>

        <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          {PERKS.map(({ key, Icon, bg, color }) => (
            <div key={key} className={`flex h-44 flex-col justify-between p-6 ${bg}`}>
              <span className="flex h-14 w-14 items-center justify-center self-end bg-white">
                <Icon size={24} className={color} />
              </span>
              <p className="text-sm font-medium text-gray-900">{t(`items.${key}`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}