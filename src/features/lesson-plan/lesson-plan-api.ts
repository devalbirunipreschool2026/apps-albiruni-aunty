import { apiRequest } from "@/shared/api/http-client";
import type {
  ApiResponse,
  PaginationMeta,
  RencanaPembelajaranItem,
} from "@/shared/api/types";

export async function fetchLessonPlans(
  hari: string,
  page = 1
): Promise<ApiResponse<{ data: RencanaPembelajaranItem[]; meta: PaginationMeta }>> {
  const query = new URLSearchParams({ page: String(page) });
  if (hari !== "") {
    query.set("hari", hari);
  }
  return apiRequest<{ data: RencanaPembelajaranItem[]; meta: PaginationMeta }>(
    `/guru/rencana-pembelajaran?${query.toString()}`
  );
}

export async function fetchLessonPlanDetail(
  id: number
): Promise<ApiResponse<{ data: RencanaPembelajaranItem }>> {
  return apiRequest<{ data: RencanaPembelajaranItem }>(
    `/guru/rencana-pembelajaran/${id}`
  );
}
