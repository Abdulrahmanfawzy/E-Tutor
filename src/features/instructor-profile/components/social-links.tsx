
import { Button } from "@/components/ui/button";
import type { SocialLink, SocialPlatform } from "../types/instructor-types";
import Link from "next/link";
import Image from "next/image";
import Linkedin, { ArrowBigDown } from "lucide-react";
import youtube from "@/assets/images/icons/youtubeicon.svg"
import Facebook from "@/assets/images/icons/Facebook.svg"
import twitter from "@/assets/images/icons/twitter.svg"
import instagram from "@/assets/images/icons/instagram.svg"
import whatsapp from "@/assets/images/icons/whatsapp.svg"
import linkedin from "@/assets/images/icons/linkedin.svg"

const ICONS: Partial<Record<SocialPlatform, string>> = {
  facebook: Facebook,
  youtube: youtube,
  twitter: twitter,
  instagram: instagram,
  whatsapp: whatsapp,
  linkedin: linkedin,
};

export function SocialLinks({ links }: SocialLinksProps) {
  return (
    <ul className="flex gap-2">
      {links.map(({ platform, href }) => {
        const iconSrc = ICONS[platform];
        return (
          <li key={platform}>
            <Button
              variant="secondary"
              size="icon"
              className="size-8 rounded-sm bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <Link
                href={href}
                aria-label={platform}
                target="_blank"
                rel="noreferrer"
                className="inline-flex size-8 items-center justify-center rounded-sm bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                {iconSrc ? (
                  <Image src={iconSrc} alt="" width={14} height={14} />
                ) : (
                  <ArrowBigDown aria-hidden className="size-4" />
                )}
              </Link>
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
