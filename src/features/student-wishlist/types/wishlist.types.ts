export interface WishlistCourse {
  id: number;
  title: string;
  slug?: string;
  image: string | null;
  rating: number;
  reviewsCount: number;
  price: number;
  originalPrice?: number;
  instructors: string[];
  isEnrolled?: boolean;
}

export interface WishlistPage {
  courses: WishlistCourse[];
  page: number;
  lastPage: number;
  total: number;
}
