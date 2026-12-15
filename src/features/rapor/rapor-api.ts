import { apiRequest } from "@/shared/api/http-client";
import type {
  ApiResponse,
  RaporFormOptions,
  RaporItem,
} from "@/shared/api/types";

export interface RaporMutationPayload {
  siswa_id?: number;
  semester?: number;
  tahun_ajaran?: string;
  guru_kelas: string;
  penutup_umum: string;
  penutup_motivasi_orangtua: string;
  penutup_penguatan_positif: string;
  pertumbuhan: {
    bulan: number;
    berat_badan: number | null;
    tinggi_badan: number | null;
    lingkar_kepala: number | null;
  }[];
  perkembangan: {
    aspek: string;
    status: string | null;
    narasi: string;
  }[];
}

export async function fetchGuruRapors(): Promise<
  ApiResponse<{ data: RaporItem[] }>
> {
  return apiRequest<{ data: RaporItem[] }>("/guru/rapors");
}

export async function fetchGuruRaporFormOptions(): Promise<
  ApiResponse<{ data: RaporFormOptions }>
> {
  return apiRequest<{ data: RaporFormOptions }>("/guru/rapors/form-options");
}

export async function fetchGuruRaporDetail(
  id: number
): Promise<ApiResponse<{ data: RaporItem }>> {
  return apiRequest<{ data: RaporItem }>(`/guru/rapors/${id}`);
}

export async function createGuruRapor(
  payload: RaporMutationPayload
): Promise<ApiResponse<{ data: RaporItem }>> {
  return apiRequest<{ data: RaporItem }>("/guru/rapors", {
    method: "POST",
    body: payload,
  });
}

export async function updateGuruRapor(
  id: number,
  payload: RaporMutationPayload
): Promise<ApiResponse<{ data: RaporItem }>> {
  return apiRequest<{ data: RaporItem }>(`/guru/rapors/${id}`, {
    method: "PUT",
    body: payload,
  });
}

export async function finalizeGuruRapor(
  id: number
): Promise<ApiResponse<{ data: RaporItem }>> {
  return apiRequest<{ data: RaporItem }>(`/guru/rapors/${id}/finalize`, {
    method: "POST",
  });
}
