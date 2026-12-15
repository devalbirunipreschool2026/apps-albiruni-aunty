import {
  buildRaporPayload,
  createDefaultRaporFormValues,
  raporFormSchema,
  resolveAspectTemplateText,
  resolveClosingTemplates,
} from "@/features/rapor/rapor-schemas";
import type { RaporFormOptions } from "@/shared/api/types";

const sampleOptions: RaporFormOptions = {
  rapor_aktif: true,
  rapor_semester: "1",
  rapor_tahun_ajaran: "2026/2027",
  guru_nama: "Aunty Nadia",
  siswa_list: [
    {
      id: 10,
      nama_lengkap: "Aisyah Humaira",
      nama_panggilan: "Aisyah",
      kelas_id: 3,
      jenis_kelamin: "P",
      tanggal_lahir: "2022-05-01",
      kelas: { id: 3, nama_kelas: "Preschool A" },
    },
  ],
  aspek_list: {
    nilai_agama: "Nilai Agama & Moral",
    motorik: "Fisik Motorik",
  },
  status_list: {
    BB: "Belum Berkembang",
    MB: "Mulai Berkembang",
    BSH: "Berkembang Sesuai Harapan",
    BSB: "Berkembang Sangat Baik",
  },
  perkembangan_templates: {
    "3": [
      {
        kelas_id: 3,
        aspek: "nilai_agama",
        indikator: "Berdoa",
        narasi_bsb: "{nama} sangat antusias memimpin doa.",
        narasi_bsh: "{nama} mampu berdoa sebelum belajar.",
        narasi_mb: "{nama} mulai mengikuti doa bersama.",
        narasi_bb: "{nama} memerlukan bimbingan saat berdoa.",
      },
    ],
  },
  penutup_templates: {
    "3": [
      {
        kelas_id: 3,
        kategori: "penutup_umum",
        narasi_template: "Perkembangan {nama} semester ini sangat baik.",
      },
      {
        kelas_id: 3,
        kategori: "motivasi_orangtua",
        narasi_template: "Terus dukung {nama} berlatih di rumah.",
      },
    ],
  },
};

describe("rapor-schemas", () => {
  it("validates WHO growth bounds and rejects out-of-range metrics", () => {
    const valid = createDefaultRaporFormValues(sampleOptions);
    valid.pertumbuhan[0].berat_badan = "15,5";
    valid.pertumbuhan[0].tinggi_badan = "98.2";
    valid.pertumbuhan[0].lingkar_kepala = "49";

    expect(raporFormSchema.safeParse(valid).success).toBe(true);

    const invalidWeight = createDefaultRaporFormValues(sampleOptions);
    invalidWeight.pertumbuhan[0].berat_badan = "99";
    expect(raporFormSchema.safeParse(invalidWeight).success).toBe(false);

    const invalidHeight = createDefaultRaporFormValues(sampleOptions);
    invalidHeight.pertumbuhan[0].tinggi_badan = "250";
    expect(raporFormSchema.safeParse(invalidHeight).success).toBe(false);
  });

  it("replaces child name placeholder in aspect and closing templates", () => {
    const aspectText = resolveAspectTemplateText(
      sampleOptions,
      10,
      "nilai_agama",
      "BSB"
    );
    expect(aspectText).toBe("Aisyah sangat antusias memimpin doa.");

    const closing = resolveClosingTemplates(sampleOptions, 10);
    expect(closing.penutup_umum).toBe(
      "Perkembangan Aisyah semester ini sangat baik."
    );
    expect(closing.penutup_motivasi_orangtua).toBe(
      "Terus dukung Aisyah berlatih di rumah."
    );
  });

  it("builds create and edit API payloads correctly", () => {
    const values = createDefaultRaporFormValues(sampleOptions);
    values.pertumbuhan[0].berat_badan = "14,2";

    const createPayload = buildRaporPayload(values, false);
    expect(createPayload.siswa_id).toBe(10);
    expect(createPayload.semester).toBe(1);
    expect(createPayload.pertumbuhan[0].berat_badan).toBe(14.2);

    const editPayload = buildRaporPayload(values, true);
    expect(editPayload.siswa_id).toBeUndefined();
    expect(editPayload.semester).toBeUndefined();
  });
});
