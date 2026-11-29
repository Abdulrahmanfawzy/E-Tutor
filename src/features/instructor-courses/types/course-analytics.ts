export interface CourseAnalyticsResponse {
  success: boolean;
  message: string;
  data: CourseAnalyticsData;
}

export interface CourseAnalyticsData {
  course: Course;
  stats: Stats;
  total_revenue: number;
  rating: Rating;
  revenue: Revenue;
  overview: Overview;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  thumbnail_url: string;
  status: string;
  category: Category;
  instructors: Instructor[];
  rating: number;
  rating_count: number;
  price: number;
  current_price: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Instructor {
  id: number;
  name: string;
  username: string;
  role: string;
}

export interface Stats {
  lectures_count: number;
  attachments_size_bytes: number;
  attachments_count: number;
  comments_count: number;
  students_count: number;
  level: string;
  language: string;
  total_seconds: number;
  total_hours: number;
  views_count: number;
}

export interface Rating {
  average: number;
  count: number;
  distribution: Distribution[];
  trend: Trend[];
}

export interface Distribution {
  stars: number;
  count: number;
  percent: number;
}

export interface Trend {
  key: string;
  label: string;
  value: number;
}

export interface Revenue {
  period: string;
  total: number;
  series: Series[];
}

export interface Series {
  key: string;
  label: string;
  value: number;
}

export interface Overview {
  period: string;
  views_total: number;
  comments_total: number;
  sales_total: number;
  series: OverviewSeries[];
}

export interface OverviewSeries {
  key: string;
  label: string;
  comments: number;
  sales: number;
}