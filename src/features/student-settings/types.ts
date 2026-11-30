export interface Socials {
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  twitter: string | null;
  whatsapp: string | null;
  youtube: string | null;
}

export interface StudentProfile {
  id: number;
  first_name: string;
  last_name: string;
  name: string;
  username: string;
  email: string;
  email_verified: boolean;
  avatar_url: string | null;
  headline: string | null;
  bio: string | null;
  phone: string | null;
  website: string | null;
  socials: Socials;
  status: string;
  roles: string[];
  is_instructor: boolean;
  is_admin: boolean;
  created_at: string;
}