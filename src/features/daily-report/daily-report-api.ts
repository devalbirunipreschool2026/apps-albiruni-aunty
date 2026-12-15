import { apiRequest } from "@/shared/api/http-client";
import type {
  ApiResponse,
  DailyReportFormOptions,
  DailyReportItem,
  PaginationMeta,
} from "@/shared/api/types";
import type { CompressedImageAsset } from "@/shared/lib/image-compressor";

export interface DailyReportPayload {
  siswa_id: number;
  tanggal: string;
  mood: string;
  activity: string;
  sarapan_pagi: string;
  sarapan_status: number | null;
  makan_siang: string;
  makan_siang_status: number | null;
  snack_sore: string;
  snack_status: number | null;
  minum_air_putih: string;
  minum_susu: string;
  tidur_siang: boolean;
  tidur_siang_durasi: string;
  bak: boolean;
  bak_frekuensi: number;
  bab: boolean;
  bab_frekuensi: number;
  kebutuhan_besok: string;
  catatan_khusus: string;
  catatan_insiden: string;
  emosi_ids: number[];
  foto_kegiatan?: CompressedImageAsset | null;
}

function buildDailyReportFormData(payload: DailyReportPayload): FormData {
  const form = new FormData();
  form.append("siswa_id", String(payload.siswa_id));
  form.append("tanggal", payload.tanggal);
  form.append("mood", payload.mood);
  form.append("activity", payload.activity);
  form.append("sarapan_pagi", payload.sarapan_pagi);
  if (payload.sarapan_status !== null) {
    form.append("sarapan_status", String(payload.sarapan_status));
  }
  form.append("makan_siang", payload.makan_siang);
  if (payload.makan_siang_status !== null) {
    form.append("makan_siang_status", String(payload.makan_siang_status));
  }
  form.append("snack_sore", payload.snack_sore);
  if (payload.snack_status !== null) {
    form.append("snack_status", String(payload.snack_status));
  }
  form.append("minum_air_putih", payload.minum_air_putih);
  form.append("minum_susu", payload.minum_susu);
  form.append("tidur_siang", payload.tidur_siang ? "1" : "0");
  form.append("tidur_siang_durasi", payload.tidur_siang_durasi);
  form.append("bak", payload.bak ? "1" : "0");
  form.append("bak_frekuensi", String(payload.bak_frekuensi));
  form.append("bab", payload.bab ? "1" : "0");
  form.append("bab_frekuensi", String(payload.bab_frekuensi));
  form.append("kebutuhan_besok", payload.kebutuhan_besok);
  form.append("catatan_khusus", payload.catatan_khusus);
  form.append("catatan_insiden", payload.catatan_insiden);

  for (const emosiId of payload.emosi_ids) {
    form.append("emosi_ids[]", String(emosiId));
  }

  if (payload.foto_kegiatan) {
    const fileBlob: unknown = {
      uri: payload.foto_kegiatan.uri,
      name: payload.foto_kegiatan.name,
      type: payload.foto_kegiatan.type,
    };
    form.append("foto_kegiatan", fileBlob as Blob);
  }

  return form;
}

export async function fetchDailyReports(
  month: number,
  year: number,
  page = 1
): Promise<ApiResponse<{ data: DailyReportItem[]; meta: PaginationMeta }>> {
  return apiRequest<{ data: DailyReportItem[]; meta: PaginationMeta }>(
    `/guru/daily-reports?month=${month}&year=${year}&page=${page}`
  );
}

export async function fetchDailyReportFormOptions(
  tanggal: string,
  dailyReportId?: number
): Promise<ApiResponse<{ data: DailyReportFormOptions }>> {
  const query = new URLSearchParams({ tanggal });
  if (dailyReportId) {
    query.set("daily_report_id", String(dailyReportId));
  }
  return apiRequest<{ data: DailyReportFormOptions }>(
    `/guru/daily-reports/form-options?${query.toString()}`
  );
}

export async function fetchDailyReportDetail(
  id: number
): Promise<ApiResponse<{ data: DailyReportItem }>> {
  return apiRequest<{ data: DailyReportItem }>(`/guru/daily-reports/${id}`);
}

export async function createDailyReport(
  payload: DailyReportPayload
): Promise<ApiResponse<{ data: DailyReportItem }>> {
  return apiRequest<{ data: DailyReportItem }>("/guru/daily-reports", {
    method: "POST",
    formData: buildDailyReportFormData(payload),
  });
}

export async function updateDailyReport(
  id: number,
  payload: DailyReportPayload
): Promise<ApiResponse<{ data: DailyReportItem }>> {
  return apiRequest<{ data: DailyReportItem }>(`/guru/daily-reports/${id}`, {
    method: "POST",
    formData: buildDailyReportFormData(payload),
  });
}

export async function finalizeDailyReport(
  id: number
): Promise<ApiResponse<{ data: DailyReportItem }>> {
  return apiRequest<{ data: DailyReportItem }>(
    `/guru/daily-reports/${id}/finalize`,
    { method: "POST" }
  );
}
