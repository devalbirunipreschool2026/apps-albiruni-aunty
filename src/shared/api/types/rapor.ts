export interface RaporPertumbuhanItem {
  id?: number;
  bulan: number;
  nama_bulan?: string;
  berat_badan: number | string | null;
  tinggi_badan: number | string | null;
  lingkar_kepala: number | string | null;
}

export interface RaporPerkembanganItem {
  id?: number;
  aspek: string;
  aspek_label?: string;
  status: string | null;
  status_label?: string | null;
  narasi: string | null;
}

export interface RaporItem {
  id: number;
  siswa_id: number;
  semester: number;
  tahun_ajaran: string;
  status: "draft" | "final";
  guru_kelas: string | null;
  penutup_umum: string | null;
  penutup_motivasi_orangtua: string | null;
  penutup_penguatan_positif: string | null;
  siswa?: {
    id: number;
    nama_lengkap: string;
    nama_panggilan: string | null;
    jenis_kelamin: string | null;
    tanggal_lahir: string | null;
    foto_url: string | null;
    kelas: { id: number; nama_kelas: string } | null;
  };
  pertumbuhans?: RaporPertumbuhanItem[];
  perkembangans?: RaporPerkembanganItem[];
}

export interface RaporPerkembanganTemplateItem {
  kelas_id: number;
  aspek: string;
  indikator: string;
  narasi_bsb: string | null;
  narasi_bsh: string | null;
  narasi_mb: string | null;
  narasi_bb: string | null;
}

export interface RaporPenutupTemplateItem {
  kelas_id: number;
  kategori: string;
  narasi_template: string;
}

export interface RaporFormOptions {
  rapor_aktif: boolean;
  rapor_semester: string;
  rapor_tahun_ajaran: string;
  guru_nama: string;
  siswa_list: {
    id: number;
    nama_lengkap: string;
    nama_panggilan: string | null;
    foto_url?: string | null;
    kelas_id: number | null;
    jenis_kelamin: string | null;
    tanggal_lahir: string | null;
    kelas: { id: number; nama_kelas: string } | null;
  }[];
  aspek_list: Record<string, string>;
  status_list: Record<string, string>;
  perkembangan_templates: Record<string, RaporPerkembanganTemplateItem[]>;
  penutup_templates: Record<string, RaporPenutupTemplateItem[]>;
}
