type DeleteCourseResponse = {
  success: boolean;
  message: string;
  data: null;
};

export async function deleteCourse(
  id: number
): Promise<DeleteCourseResponse> {
  const response = await fetch(`/api/instructor/courses/${id}`, {
    method: "DELETE",
  });

  const data: DeleteCourseResponse = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to delete course");
  }

  return data;
}