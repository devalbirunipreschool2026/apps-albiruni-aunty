export interface RencanaPembelajaranItem {
  id: number;
  nama_rencana: string;
  tema: string | null;
  sub_tema: string | null;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  is_active: boolean;
  kelas: { id: number; nama_kelas: string } | null;
  creator: { id: number; name: string } | null;
  kegiatan_harian?: {
    id: number;
    hari: string;
    tanggal: string | null;
    nama_aktivitas: string;
    deskripsi: string | null;
    target_perkembangan: string | null;
    alat_bahan: string | null;
    instruksi: string | null;
    foto_url: string | null;
    video_url: string | null;
    file_materi_url: string | null;
  }[];
}
