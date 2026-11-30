// API Types

export interface AboutContentItem {
  type: string;
  eyebrow?: string;
  title?: string;
  body?: string;
  image?: string;
  cta?: {
    label: string;
    url: string;
  };
  images?: string[];
}

export interface AboutPageData {
  id: number;
  slug: string;
  title: string;
  content: AboutContentItem[];
  updated_at: string;
}

export interface Partner {
  id: number;
  name: string;
  logo_url: string;
  sort: number;
}

export interface AboutStatResponse {
  key: string;
  label: string;
  value: string | number;
}

export interface AboutTestimonial {
  id: number;
  name: string;
  title: string;
  quote: string;
  avatar_url: string;
}

export interface AboutResponse {
  success: boolean;
  message: string | null;
  data: {
    page: AboutPageData;
    stats: AboutStatResponse[];
    partners: Partner[];
    testimonials: AboutTestimonial[];
  };
}

// UI Types

export interface AboutHeroData {
  foundedYear: string;
  title: string;
  description: string;
  image: string;
}

export interface Company {
  id: number;
  name: string;
  logo: string;
}

export interface MissionData {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
}

export interface GalleryData {
  eyebrow: string;
  title: string;
  description: string;
  images: string[];
  buttonText: string;
}

export interface Testimonial {
  id: number;
  content: string;
  author: string;
  role: string;
  company: string;
}

export type StatIcon = "users" | "book" | "globe" | "badge" | "layers";

export interface AboutStat {
  id: number;
  icon: StatIcon;
  value: string | number;
  label: string;
}