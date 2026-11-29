export type CourseCategory = string;
export type SocialPlatform =
  | "facebook"
  | "instagram"
  | "linkedin"
  | "twitter"
  | "whatsapp"
  | "youtube";

export interface Course {
  id: string;
  title: string;
  subtitle?: string;
  category: CourseCategory;
  price: number;
  rating: number;
  students: number;
  imageUrl: string;
}

export interface SocialLink {
  platform: SocialPlatform;
  href: string;
}

export interface Instructor {
  name: string;
  headline: string;
  badge: string | null;
  avatarUrl: string;
  rating: number;
  reviewsCount: number;
  studentsCount: number;
  coursesCount: number;
  website: string | null;
  bio: string[];
  socials: SocialLink[];
  courses: Course[];
}
