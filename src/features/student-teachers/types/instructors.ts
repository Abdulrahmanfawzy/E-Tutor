export interface InstructorListItem {
  id: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  rating: number;
  studentsCount: number;
}

export interface SelectOption {
  value: string;
  label: string;
}
