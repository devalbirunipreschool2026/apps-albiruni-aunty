import type { GuruKelasSummary } from "@/shared/api/types/common";

export interface EmosiOption {
  id: number;
  nama_emosi: string;
  deskripsi: string | null;
}

export interface DailyReportItem {
  id: number;
  siswa_id: number;
  user_id: number;
  tanggal: string;
  mood: string | null;
  activity: string | null;
  sarapan_pagi: string | null;
  sarapan_status: number | null;
  makan_siang: string | null;
  makan_siang_status: number | null;
  snack_sore: string | null;
  snack_status: number | null;
  minum_air_putih: string | null;
  minum_susu: string | null;
  tidur_siang: boolean;
  tidur_siang_durasi: string | null;
  bak: boolean;
  bak_frekuensi: number | null;
  bab: boolean;
  bab_frekuensi: number | null;
  kebutuhan_besok: string | null;
  catatan_khusus: string | null;
  catatan_insiden: string | null;
  foto_url: string | null;
  is_final: boolean;
  sudah_checkout?: boolean;
  missing_fields?: string[];
  siswa?: {
    id: number;
    nama_lengkap: string;
    nama_panggilan: string | null;
    foto_url: string | null;
    kelas: { id: number; nama_kelas: string } | null;
  };
  author?: { id: number; name: string } | null;
  emosis?: EmosiOption[];
}

export interface DailyReportFormOptions {
  tanggal: string;
  siswa_list: {
    id: number;
    nama_lengkap: string;
    nama_panggilan: string | null;
    foto_url?: string | null;
    kelas_id: number | null;
    kelas: GuruKelasSummary | null;
  }[];
  emosis: EmosiOption[];
  menu_makanan: Record<string, string>;
  kegiatan_harian: {
    id: number;
    hari: string;
    tanggal: string | null;
    nama_aktivitas: string;
    deskripsi: string | null;
  }[];
}
