import { z } from "zod";
import type { RaporMutationPayload } from "@/features/rapor/rapor-api";
import type { RaporFormOptions, RaporItem } from "@/shared/api/types";
import { parseDecimalOrNull } from "@/shared/lib/date-utils";

export const RAPOR_FORM_STEPS = [
  "Identitas",
  "Pertumbuhan",
  "Perkembangan",
  "Penutup",
] as const;

function createWhoMetricSchema(min: number, max: number, label: string) {
  return z
    .string()
    .trim()
    .refine((raw) => {
      if (raw === "") {
        return true;
      }
      const parsed = parseDecimalOrNull(raw);
      return parsed !== null && parsed >= min && parsed <= max;
    }, `${label} harus antara ${min}-${max}.`);
}

export const raporGrowthRowSchema = z.object({
  bulan: z.number().int().min(1).max(12),
  berat_badan: createWhoMetricSchema(2, 50, "Berat badan (kg)"),
  tinggi_badan: createWhoMetricSchema(40, 150, "Tinggi badan (cm)"),
  lingkar_kepala: createWhoMetricSchema(30, 65, "Lingkar kepala (cm)"),
});

export const raporDevelopmentRowSchema = z.object({
  aspek: z.string().min(1),
  status: z.string(),
  narasi: z.string(),
});

export const raporFormSchema = z.object({
  siswa_id: z.number().int().positive("Pilih siswa terlebih dahulu."),
  semester: z.number().int().min(1).max(2),
  tahun_ajaran: z.string().trim().min(1, "Tahun ajaran wajib diisi."),
  guru_kelas: z.string().trim().min(1, "Nama Aunty kelas wajib diisi."),
  pertumbuhan: z.array(raporGrowthRowSchema),
  perkembangan: z.array(raporDevelopmentRowSchema),
  penutup_umum: z.string(),
  penutup_motivasi_orangtua: z.string(),
  penutup_penguatan_positif: z.string(),
});

export type RaporFormValues = z.infer<typeof raporFormSchema>;

export function getSemesterMonths(semester: number): number[] {
  return semester === 1 ? [7, 8, 9, 10, 11, 12] : [1, 2, 3, 4, 5, 6];
}

export function createDefaultRaporFormValues(
  options?: RaporFormOptions
): RaporFormValues {
  const semester =
    options && Number.parseInt(options.rapor_semester, 10) === 2 ? 2 : 1;
  const aspectKeys = options ? Object.keys(options.aspek_list) : [];
  return {
    siswa_id: options?.siswa_list[0]?.id ?? 0,
    semester,
    tahun_ajaran: options?.rapor_tahun_ajaran ?? "",
    guru_kelas: options?.guru_nama ?? "",
    pertumbuhan: getSemesterMonths(semester).map((bulan) => ({
      bulan,
      berat_badan: "",
      tinggi_badan: "",
      lingkar_kepala: "",
    })),
    perkembangan: aspectKeys.map((aspek) => ({
      aspek,
      status: "BSH",
      narasi: "",
    })),
    penutup_umum: "",
    penutup_motivasi_orangtua: "",
    penutup_penguatan_positif: "",
  };
}

export function mapRaporToFormValues(
  rapor: RaporItem,
  options: RaporFormOptions
): RaporFormValues {
  const aspectKeys = Object.keys(options.aspek_list);
  const months = getSemesterMonths(rapor.semester);

  return {
    siswa_id: rapor.siswa_id,
    semester: rapor.semester,
    tahun_ajaran: rapor.tahun_ajaran,
    guru_kelas: rapor.guru_kelas ?? options.guru_nama,
    pertumbuhan: months.map((bulan) => {
      const existing = (rapor.pertumbuhans ?? []).find(
        (p) => p.bulan === bulan
      );
      return {
        bulan,
        berat_badan:
          existing?.berat_badan !== null &&
          existing?.berat_badan !== undefined
            ? String(existing.berat_badan)
            : "",
        tinggi_badan:
          existing?.tinggi_badan !== null &&
          existing?.tinggi_badan !== undefined
            ? String(existing.tinggi_badan)
            : "",
        lingkar_kepala:
          existing?.lingkar_kepala !== null &&
          existing?.lingkar_kepala !== undefined
            ? String(existing.lingkar_kepala)
            : "",
      };
    }),
    perkembangan: aspectKeys.map((aspek) => {
      const existing = (rapor.perkembangans ?? []).find(
        (p) => p.aspek === aspek
      );
      return {
        aspek,
        status: existing?.status ?? "BSH",
        narasi: existing?.narasi ?? "",
      };
    }),
    penutup_umum: rapor.penutup_umum ?? "",
    penutup_motivasi_orangtua: rapor.penutup_motivasi_orangtua ?? "",
    penutup_penguatan_positif: rapor.penutup_penguatan_positif ?? "",
  };
}

export function resolveAspectTemplateText(
  options: RaporFormOptions,
  siswaId: number,
  aspek: string,
  status: string
): string | null {
  const siswa = options.siswa_list.find((s) => s.id === siswaId);
  const kelasKey = siswa?.kelas_id ? String(siswa.kelas_id) : "";
  const templates = options.perkembangan_templates[kelasKey] ?? [];
  const matched = templates.find((t) => t.aspek === aspek);
  if (!matched) {
    return null;
  }

  const rawText =
    status === "BSB"
      ? matched.narasi_bsb
      : status === "BSH"
        ? matched.narasi_bsh
        : status === "MB"
          ? matched.narasi_mb
          : matched.narasi_bb;

  if (!rawText) {
    return null;
  }

  const childName = siswa?.nama_panggilan || siswa?.nama_lengkap || "Ananda";
  return rawText.replace(/\{nama\}/gi, childName);
}

export function resolveClosingTemplates(
  options: RaporFormOptions,
  siswaId: number
): {
  penutup_umum?: string;
  penutup_motivasi_orangtua?: string;
  penutup_penguatan_positif?: string;
} {
  const siswa = options.siswa_list.find((s) => s.id === siswaId);
  const kelasKey = siswa?.kelas_id ? String(siswa.kelas_id) : "";
  const templates = options.penutup_templates[kelasKey] ?? [];
  const childName = siswa?.nama_panggilan || siswa?.nama_lengkap || "Ananda";

  const umum = templates.find((t) => t.kategori === "penutup_umum");
  const motivasi = templates.find((t) => t.kategori === "motivasi_orangtua");
  const penguatan = templates.find((t) => t.kategori === "penguatan_positif");

  return {
    penutup_umum: umum?.narasi_template.replace(/\{nama\}/gi, childName),
    penutup_motivasi_orangtua: motivasi?.narasi_template.replace(
      /\{nama\}/gi,
      childName
    ),
    penutup_penguatan_positif: penguatan?.narasi_template.replace(
      /\{nama\}/gi,
      childName
    ),
  };
}

export function buildRaporPayload(
  values: RaporFormValues,
  isEdit: boolean
): RaporMutationPayload {
  return {
    ...(isEdit
      ? {}
      : {
          siswa_id: values.siswa_id,
          semester: values.semester,
          tahun_ajaran: values.tahun_ajaran,
        }),
    guru_kelas: values.guru_kelas,
    penutup_umum: values.penutup_umum,
    penutup_motivasi_orangtua: values.penutup_motivasi_orangtua,
    penutup_penguatan_positif: values.penutup_penguatan_positif,
    pertumbuhan: values.pertumbuhan.map((row) => ({
      bulan: row.bulan,
      berat_badan: parseDecimalOrNull(row.berat_badan),
      tinggi_badan: parseDecimalOrNull(row.tinggi_badan),
      lingkar_kepala: parseDecimalOrNull(row.lingkar_kepala),
    })),
    perkembangan: values.perkembangan.map((row) => ({
      aspek: row.aspek,
      status: row.status || null,
      narasi: row.narasi,
    })),
  };
}
