// API Types

export interface HomeCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  color: string;
  parent_id: number | null;
  courses_count: number;
}

export interface HomeCourseCategory {
  id: number;
  name: string;
  slug: string;
  color: string;
}

export interface HomeCourseInstructor {
  id: number;
  name: string;
  username: string;
  headline: string;
  avatar_url: string;
}

export interface HomeCourse {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  thumbnail_url: string;
  category: HomeCourseCategory;
  instructor: HomeCourseInstructor;
  level: string;
  duration: string;
  price: number;
  current_price: number;
  discount_percent: number;
  is_free: boolean;
  rating: number;
  rating_count: number;
  students_count: number;
  status: string;
  is_enrolled: boolean;
  in_cart: boolean;
  in_wishlist: boolean;
}

export interface HomeInstructor {
  id: number;
  name: string;
  username: string;
  headline: string;
  avatar_url: string;
  bio: string;
  rating: number;
  reviews_count: number;
  students_count: number;
  courses_count: number;
}

export interface HomeResponse {
  success: boolean;
  message: string | null;
  data: {
    top_categories: HomeCategory[];
    best_selling: HomeCourse[];
    featured: HomeCourse[];
    recently_added: HomeCourse[];
    top_instructors: HomeInstructor[];
  };
}

// UI Types

export interface Category {
  id: number;
  name: string;
  slug: string;
  coursesCount: string;
  icon: string;
  color: string;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  instructor: string;
  instructorImage: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  isFree: boolean;
  rating: number;
  ratingCount: number;
  students: string;
  image: string;
  tag: string;
  level: string;
  duration: string;
}

export interface Instructor {
  id: number;
  username: string;
  name: string;
  job: string;
  bio: string;
  rating: number;
  reviewsCount: number;
  students: string;
  coursesCount: number;
  image: string;
}