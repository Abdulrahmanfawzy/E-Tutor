export async function deletePayoutMethod(id: number) {
  const response = await fetch(
    `/api/instructor/payout-methods/${id}`,
    {
      method: "DELETE",
      headers: {
        Accept: "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to delete payout method");
  }

  return data;
}