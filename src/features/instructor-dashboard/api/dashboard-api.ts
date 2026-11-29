import "server-only";

import { getAccessToken } from "@/features/auth/hooks/get-access-token";
import { InstructorDashboardResponse } from './../types/dashboard';

export async function getInstructorDashboard(): Promise<InstructorDashboardResponse> {
  const response = await fetch("/api/instructor/dashboard");

export async function getInstructorDashboard():Promise<InstructorDashboardResponse>{
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("You are not signed in.");
  }

  const response = await fetch(`${process.env.API}api/v1/instructor/dashboard`,{
    headers: {
        Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    
  })
  const data:InstructorDashboardResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message);
  }
 
return data;
 
}
