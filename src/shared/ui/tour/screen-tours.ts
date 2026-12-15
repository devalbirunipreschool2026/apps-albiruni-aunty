import type { TourStepConfig } from "@/shared/ui/tour/tour-types";

export const SCREEN_TOURS = {
  dailyReportForm: [
    {
      id: "progress",
      title: "Progres Kelengkapan Laporan",
      description:
        "Pantau berapa bagian laporan harian yang sudah terisi sebelum menyimpan atau memfinalisasi.",
      placement: "bottom",
    },
    {
      id: "student",
      title: "Pilih Siswa & Tanggal",
      description:
        "Pilih nama siswa yang didampingi hari ini dan pastikan tanggal kegiatan sudah tepat.",
      placement: "bottom",
    },
    {
      id: "submit",
      title: "Simpan sebagai Draft",
      description:
        "Simpan draft terlebih dahulu agar laporan dapat ditinjau atau difinalisasi lewat halaman detail.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],

  dailyReportDetail: [
    {
      id: "header",
      title: "Identitas & Status Laporan",
      description:
        "Status Draft masih bisa diperbarui, sedangkan Final sudah terkirim ke orang tua siswa.",
      placement: "bottom",
    },
    {
      id: "summary",
      title: "Ringkasan Penilaian Harian",
      description:
        "Periksa kondisi emosi, aktivitas, asupan makanan, tidur siang, dan catatan Aunty di sini.",
      placement: "bottom",
    },
    {
      id: "actions",
      title: "Ubah Draft atau Finalisasi",
      description:
        "Ketuk Ubah Draft untuk menyempurnakan isi atau Finalisasi untuk mengirim laporan ke orang tua.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],

  raporForm: [
    {
      id: "stepper",
      title: "4 Tahap Pengisian Rapor",
      description:
        "Berpindah antar tahap Identitas, Pertumbuhan WHO, 7 Aspek Perkembangan, dan Penutup.",
      placement: "bottom",
    },
    {
      id: "step-body",
      title: "Formulir Tahap Aktif",
      description:
        "Isi setiap data pertumbuhan dan perkembangan siswa pada kartu tahap yang sedang aktif.",
      placement: "bottom",
    },
    {
      id: "footer",
      title: "Navigasi & Simpan Draft",
      description:
        "Gunakan tombol Sebelumnya, Lanjut, atau Simpan Draft setelah semua bagian terisi.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],

  raporDetail: [
    {
      id: "header",
      title: "Informasi & Status Rapor",
      description:
        "Menampilkan nama siswa, semester, tahun ajaran, kelas, serta status Draft atau Final.",
      placement: "bottom",
    },
    {
      id: "growth",
      title: "Analisis Pertumbuhan WHO",
      description:
        "Ringkasan berat badan, tinggi badan, lingkar kepala, dan kategori gizi otomatis.",
      placement: "bottom",
    },
    {
      id: "actions",
      title: "Finalisasi & Unduh PDF",
      description:
        "Finalisasi rapor atau langsung unduh berkas PDF resmi untuk dibagikan.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],

  lessonPlanDetail: [
    {
      id: "header",
      title: "Info Tema & Periode Rencana",
      description:
        "Ringkasan tema, subtema, kelas, dan rentang tanggal pelaksanaan rencana pembelajaran.",
      placement: "bottom",
    },
    {
      id: "activities",
      title: "Rincian Aktivitas & Materi",
      description:
        "Lihat deskripsi kegiatan harian, target perkembangan, alat bahan, serta tautan video atau materi.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],

  notifications: [
    {
      id: "controls",
      title: "Filter & Tandai Dibaca",
      description:
        "Saring pesan yang belum dibaca atau tandai seluruh notifikasi sebagai sudah dibaca sekaligus.",
      placement: "bottom",
    },
    {
      id: "list",
      title: "Kotak Masuk Notifikasi",
      description:
        "Ketuk setiap notifikasi untuk menandai dibaca otomatis dan langsung menuju halaman terkait.",
      placement: "top",
    },
  ] satisfies TourStepConfig[],
};
