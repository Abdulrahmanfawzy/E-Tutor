export interface InstructorApplicationPayload {
  expertise: string;
  category_id: number;
  sample_url?: string;
  bio: string;
  payout_country: string;
  agree_terms: boolean;
}

export interface InstructorApplicationRecord {
  id: number;
  status: string;
  expertise: string;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  bio: string;
  sample_url: string | null;
  payout_country: string;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
}

export interface InstructorApplicationApiResponse {
  success: true;
  message: string;
  data: InstructorApplicationRecord;
}

export type InstructorApplicationActionResult =
  | {
      success: true;
      message: string;
      data: InstructorApplicationRecord;
    }
  | {
      success: false;
      message: string;
      status?: number;
      fieldErrors?: Record<string, string[]>;
      requiresAuthentication?: boolean;
    };
