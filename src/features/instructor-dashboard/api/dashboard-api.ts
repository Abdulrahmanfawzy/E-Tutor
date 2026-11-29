import type { InstructorDashboardResponse } from "../types/dashboard";

export async function getInstructorDashboard(): Promise<InstructorDashboardResponse> {
  const response = await fetch("/api/instructor/dashboard");

  const data: InstructorDashboardResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message);
  }

  return data;
}