import type {
  HomeCategory,
  HomeCourse,
  HomeInstructor,
  Category,
  Course,
  Instructor,
} from "../types/home.types";

const categoryColors: Record<number, string> = {
  1: "bg-violet-100 text-violet-500",
  2: "bg-green-100 text-green-600",
  3: "bg-orange-100 text-orange-500",
  4: "bg-rose-100 text-rose-500",
  5: "bg-orange-100 text-orange-500",
  6: "bg-slate-100 text-slate-600",
  7: "bg-indigo-100 text-indigo-500",
  8: "bg-slate-100 text-slate-600",
  9: "bg-orange-100 text-orange-500",
  10: "bg-rose-100 text-rose-500",
  11: "bg-green-100 text-green-600",
  12: "bg-orange-100 text-orange-500",
};

export const mapHomeCategory = (
  category: HomeCategory,
): Category => ({
  id: category.id,
  name: category.name,
  slug: category.slug,
  coursesCount: `${category.courses_count.toLocaleString()} Courses`,
  icon: category.icon,
  color: categoryColors[category.id] ?? "bg-slate-100 text-slate-600",
});

export const mapHomeCourse = (course: HomeCourse): Course => ({
  id: course.id,
  slug: course.slug,
  title: course.title,
  subtitle: course.subtitle,
  instructor: course.instructor.name,
  instructorImage: course.instructor.avatar_url,
  price: course.current_price,
  originalPrice: course.price,
  discountPercent: course.discount_percent,
  isFree: course.is_free,
  rating: course.rating,
  ratingCount: course.rating_count,
  students: `${course.students_count.toLocaleString()} students`,
  image: course.thumbnail_url,
  tag: course.category.name.toUpperCase(),
  level: course.level,
  duration: course.duration,
});

export const mapHomeInstructor = (
  instructor: HomeInstructor,
): Instructor => ({
  id: instructor.id,
  username: instructor.username,
  name: instructor.name,
  job: instructor.headline,
  bio: instructor.bio,
  rating: instructor.rating,
  reviewsCount: instructor.reviews_count,
  students: `${instructor.students_count.toLocaleString()} students`,
  coursesCount: instructor.courses_count,
  image: instructor.avatar_url,
});