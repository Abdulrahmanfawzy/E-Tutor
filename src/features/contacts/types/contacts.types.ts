
export interface ContactBranch {
  id: number;
  name: string;
  city: string;
  address: string;
  image_url: string;
  lat: number;
  lng: number;
  sort: number;
}

export interface ContactInfo {
  emails: string[];
  phones: string[];
  address: string;
}

export interface ContactPageContent {
  type: string;
  title?: string;
  body?: string;
  cta?: {
    label: string;
    value: string;
  };
  lat?: number;
  lng?: number;
  zoom?: number;
}

export interface ContactPage {
  id: number;
  slug: string;
  title: string;
  content: ContactPageContent[];
  updated_at: string;
}

export interface ContactResponse {
  success: boolean;
  message: string | null;
  data: {
    page: ContactPage;
    branches: ContactBranch[];
    contact_info: ContactInfo;
  };
}

export interface ContactFormData {
  first_name: string;
  last_name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactSubmitResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
  };
}

// Types used by existing UI components

export interface ContactHeroData {
  title: string;
  description: string;
  email: string;
  image: string;
}

export interface Branch {
  id: number;
  name: string;
  address: string;
  image: string;
}

export interface ContactMapLocation {
  lat: number;
  lng: number;
  zoom: number;
}
