import { z } from "zod";
import type { DailyReportFormOptions, DailyReportItem } from "@/shared/api/types";

export const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const portionOptions = [
  { label: "Tidak Ada", value: -1 },
  { label: "0%", value: 0 },
  { label: "25%", value: 1 },
  { label: "50%", value: 2 },
  { label: "75%", value: 3 },
  { label: "Habis", value: 4 },
  { label: "Tambah", value: 5 },
] as const;

export const dailyReportSchema = z.object({
  siswa_id: z.number().int().positive("Pilih siswa terlebih dahulu."),
  tanggal: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD."),
  mood: z.string(),
  emosi_ids: z.array(z.number().int().positive()),
  activity: z.string(),
  sarapan_pagi: z.string(),
  sarapan_status: z.number().int().nullable(),
  makan_siang: z.string(),
  makan_siang_status: z.number().int().nullable(),
  snack_sore: z.string(),
  snack_status: z.number().int().nullable(),
  minum_air_putih: z.string(),
  minum_susu: z.string(),
  tidur_siang: z.boolean(),
  tidur_siang_durasi: z.string(),
  bak: z.boolean(),
  bak_frekuensi: z
    .string()
    .trim()
    .regex(/^\d*$/, "Frekuensi BAK harus berupa angka."),
  bab: z.boolean(),
  bab_frekuensi: z
    .string()
    .trim()
    .regex(/^\d*$/, "Frekuensi BAB harus berupa angka."),
  kebutuhan_besok: z.string(),
  catatan_khusus: z.string(),
  catatan_insiden: z.string(),
});

export type DailyReportFormValues = z.infer<typeof dailyReportSchema>;

function asText(value: unknown, fallback = ""): string {
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return fallback;
}

function hasNonEmptyText(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

export function createDefaultDailyReportValues(
  todayIso: string,
  options?: DailyReportFormOptions
): DailyReportFormValues {
  const menu = options?.menu_makanan;
  const students = Array.isArray(options?.siswa_list)
    ? options.siswa_list
    : [];

  return {
    siswa_id: students[0]?.id ?? 0,
    tanggal: asText(options?.tanggal, todayIso),
    mood: "",
    emosi_ids: [],
    activity: "",
    sarapan_pagi: asText(menu?.sarapan_pagi),
    sarapan_status: 4,
    makan_siang: asText(menu?.makan_siang),
    makan_siang_status: 4,
    snack_sore: asText(menu?.snack_sore),
    snack_status: 4,
    minum_air_putih: "",
    minum_susu: "",
    tidur_siang: true,
    tidur_siang_durasi: "60 menit",
    bak: true,
    bak_frekuensi: "2",
    bab: false,
    bab_frekuensi: "0",
    kebutuhan_besok: "",
    catatan_khusus: "",
    catatan_insiden: "",
  };
}

export function mapReportToFormValues(
  report: DailyReportItem
): DailyReportFormValues {
  return {
    siswa_id: typeof report.siswa_id === "number" ? report.siswa_id : 0,
    tanggal: asText(report.tanggal),
    mood: asText(report.mood),
    emosi_ids: Array.isArray(report.emosis)
      ? report.emosis.map((e) => e.id)
      : [],
    activity: asText(report.activity),
    sarapan_pagi: asText(report.sarapan_pagi),
    sarapan_status:
      typeof report.sarapan_status === "number" ? report.sarapan_status : null,
    makan_siang: asText(report.makan_siang),
    makan_siang_status:
      typeof report.makan_siang_status === "number"
        ? report.makan_siang_status
        : null,
    snack_sore: asText(report.snack_sore),
    snack_status:
      typeof report.snack_status === "number" ? report.snack_status : null,
    minum_air_putih: asText(report.minum_air_putih),
    minum_susu: asText(report.minum_susu),
    tidur_siang: Boolean(report.tidur_siang),
    tidur_siang_durasi: asText(report.tidur_siang_durasi),
    bak: Boolean(report.bak),
    bak_frekuensi: String(report.bak_frekuensi ?? 0),
    bab: Boolean(report.bab),
    bab_frekuensi: String(report.bab_frekuensi ?? 0),
    kebutuhan_besok: asText(report.kebutuhan_besok),
    catatan_khusus: asText(report.catatan_khusus),
    catatan_insiden: asText(report.catatan_insiden),
  };
}

export function computeCompletionProgress(
  values: Partial<DailyReportFormValues> | undefined,
  hasPhoto: boolean
): { completed: number; total: number; percent: number } {
  const safeValues = values ?? {};
  const checks = [
    typeof safeValues.siswa_id === "number" && safeValues.siswa_id > 0,
    hasNonEmptyText(safeValues.mood) ||
      (Array.isArray(safeValues.emosi_ids) && safeValues.emosi_ids.length > 0),
    hasNonEmptyText(safeValues.activity),
    hasNonEmptyText(safeValues.sarapan_pagi),
    hasNonEmptyText(safeValues.makan_siang),
    hasNonEmptyText(safeValues.snack_sore),
    hasNonEmptyText(safeValues.minum_air_putih) ||
      hasNonEmptyText(safeValues.minum_susu),
    Boolean(hasPhoto),
  ];
  const completed = checks.filter(Boolean).length;
  const total = checks.length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}
