"use client"
import CourseBreadcrumb from "@/features/instructor-courses/components/course-breadCrumb";
import CourseHeader from "@/features/instructor-courses/components/course-header";
import StatTiles from "@/features/instructor-courses/components/course-stats-tiles";
import CourseOverviewChart from "@/features/instructor-dashboard/components/course-overview-chart";
import CourseRating from "@/features/instructor-dashboard/components/course-rating";
import RevenueChart from "@/features/instructor-dashboard/components/revenue-chart";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { getCourseAnalytics } from "@/features/instructor-courses/api/course-analytics-api";
import LoadingSkeleton from "@/components/common/loading-skeleton";
import ErrorState from "@/components/common/error-state";


export default function CourseDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const { data, isLoading, isError,refetch } = useQuery({
  queryKey: ["course-analytics", id, "month"],
  queryFn: () => getCourseAnalytics(id, "month"),
  enabled: Number.isFinite(id) && id > 0,
});

if (isLoading) return <LoadingSkeleton/>;

if (isError || !data?.success) {
  return <ErrorState onRetry={()=>refetch()}  />
}


const course = data.data.course;

const courseHeaderData = {
  image: course.thumbnail_url,
  uploadedAt: course.created_at,
  updatedAt: course.updated_at,
  title: course.title,
  subtitle: course.subtitle,
  instructors: course.instructors.map((instructor) => ({
    name: instructor.name,
  })),
  rating: course.rating,
  ratingCount: course.rating_count,
  price: course.current_price,
  revenue: data.data.total_revenue,
};
  
  return (



    <div className="flex flex-col gap-6">
      <CourseBreadcrumb
        items={[
        { label: course.category.name },
{ label: course.title },
        ]}
      />

      <CourseHeader course={courseHeaderData} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StatTiles stats={data.data.stats}  />
        <CourseRating chartData={data.data.rating} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RevenueChart chartData={data.data.revenue.series} />
        <CourseOverviewChart chartData={data.data.overview} />
      </div>
    </div>
  );
}