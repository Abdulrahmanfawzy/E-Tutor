export interface Faq {
  id: number;
  faq_category_id: number;
  question: string;
  answer: string;
  sort: number;
}

export interface FaqCategory {
  id: number;
  audience: "student" | "instructor";
  name: string;
  sort: number;
  faqs: Faq[];
}

export interface FaqsResponse {
  success: boolean;
  message: string | null;
  data: {
    audience: "student" | "instructor";
    audiences: string[];
    categories: FaqCategory[];
  };
}