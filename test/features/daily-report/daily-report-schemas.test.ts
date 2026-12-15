import {
  computeCompletionProgress,
  createDefaultDailyReportValues,
  dailyReportSchema,
  mapReportToFormValues,
} from "@/features/daily-report/daily-report-schemas";
import type { DailyReportItem } from "@/shared/api/types";

describe("daily-report-schemas", () => {
  it("validates required student id, iso date, and numeric toilet frequency", () => {
    const defaults = createDefaultDailyReportValues("2026-12-15");
    defaults.siswa_id = 12;

    expect(dailyReportSchema.safeParse(defaults).success).toBe(true);

    expect(
      dailyReportSchema.safeParse({
        ...defaults,
        siswa_id: 0,
      }).success
    ).toBe(false);

    expect(
      dailyReportSchema.safeParse({
        ...defaults,
        tanggal: "15-12-2026",
      }).success
    ).toBe(false);

    expect(
      dailyReportSchema.safeParse({
        ...defaults,
        bak_frekuensi: "abc",
      }).success
    ).toBe(false);
  });

  it("maps existing daily report item into editable form values", () => {
    const sampleReport: DailyReportItem = {
      id: 99,
      siswa_id: 5,
      user_id: 2,
      tanggal: "2026-12-15",
      mood: "Ceria",
      activity: "Menggambar bebas",
      sarapan_pagi: "Bubur ayam",
      sarapan_status: 4,
      makan_siang: "Nasi sop",
      makan_siang_status: 3,
      snack_sore: "Biskuit",
      snack_status: 4,
      minum_air_putih: "3 gelas",
      minum_susu: "1 botol",
      tidur_siang: true,
      tidur_siang_durasi: "45 menit",
      bak: true,
      bak_frekuensi: 3,
      bab: false,
      bab_frekuensi: 0,
      kebutuhan_besok: null,
      catatan_khusus: null,
      catatan_insiden: null,
      foto_url: "https://example.com/foto.jpg",
      is_final: false,
      emosis: [{ id: 1, nama_emosi: "Senang", deskripsi: null }],
    };

    const mapped = mapReportToFormValues(sampleReport);
    expect(mapped.siswa_id).toBe(5);
    expect(mapped.emosi_ids).toEqual([1]);
    expect(mapped.bak_frekuensi).toBe("3");

    const progress = computeCompletionProgress(mapped, true);
    expect(progress.completed).toBe(8);
    expect(progress.percent).toBe(100);
  });

  it("handles partial, undefined, or non-string runtime values without crashing", () => {
    expect(computeCompletionProgress({}, false)).toEqual({
      completed: 0,
      total: 8,
      percent: 0,
    });
    expect(computeCompletionProgress(undefined, true)).toEqual({
      completed: 1,
      total: 8,
      percent: 13,
    });

    const malformed = {
      siswa_id: 1,
      mood: 123 as unknown as string,
      sarapan_pagi: { label: "Bubur" } as unknown as string,
      emosi_ids: "invalid" as unknown as number[],
    };
    expect(computeCompletionProgress(malformed, false)).toEqual({
      completed: 1,
      total: 8,
      percent: 13,
    });
  });
});
