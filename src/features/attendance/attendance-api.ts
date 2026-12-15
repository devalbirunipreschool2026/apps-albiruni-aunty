import { apiRequest } from "@/shared/api/http-client";
import type {
  ApiResponse,
  GuruAttendanceData,
  GuruAttendanceItem,
  GuruDashboardData,
} from "@/shared/api/types";
import type { CompressedImageAsset } from "@/shared/lib/image-compressor";

export async function fetchGuruDashboard(): Promise<
  ApiResponse<{ data: GuruDashboardData }>
> {
  return apiRequest<{ data: GuruDashboardData }>("/guru/dashboard");
}

export async function fetchGuruAttendance(): Promise<
  ApiResponse<{ data: GuruAttendanceData }>
> {
  return apiRequest<{ data: GuruAttendanceData }>("/guru/absensi");
}

export async function submitGuruCheckIn(
  catatan: string
): Promise<ApiResponse<{ data: GuruAttendanceItem }>> {
  return apiRequest<{ data: GuruAttendanceItem }>("/guru/absensi/check-in", {
    method: "POST",
    body: { catatan: catatan.trim() || null },
  });
}

export async function submitGuruCheckOut(
  catatan: string
): Promise<ApiResponse<{ data: GuruAttendanceItem }>> {
  return apiRequest<{ data: GuruAttendanceItem }>("/guru/absensi/check-out", {
    method: "POST",
    body: { catatan: catatan.trim() || null },
  });
}

export async function uploadGuruProfilePhoto(
  photo: CompressedImageAsset
): Promise<ApiResponse<{ data: { foto_url: string | null } }>> {
  const form = new FormData();
  const fileBlob: unknown = {
    uri: photo.uri,
    name: photo.name,
    type: photo.type,
  };
  form.append("foto", fileBlob as Blob);

  return apiRequest<{ data: { foto_url: string | null } }>(
    "/guru/profile/photo",
    {
      method: "POST",
      formData: form,
    }
  );
}

export async function deleteGuruProfilePhoto(): Promise<
  ApiResponse<{ message?: string }>
> {
  return apiRequest<{ message?: string }>("/guru/profile/photo", {
    method: "DELETE",
  });
}
