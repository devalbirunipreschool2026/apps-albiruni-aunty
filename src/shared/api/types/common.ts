export interface GuruKelasSummary {
  id: number;
  nama_kelas: string;
  kategori: string;
}

export interface GuruProfileSummary {
  id: number;
  nama_lengkap: string;
  nip: string | null;
  foto_url: string | null;
  guru_utama_id: number | null;
  kelas: GuruKelasSummary | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  nohp: string | null;
  role: "guru" | "orangtua" | "admin";
  is_it: boolean;
  must_reset_password: boolean;
  guru?: GuruProfileSummary | null;
}

export interface GuruDashboardData {
  today_stats: {
    siswa_hadir: number;
    total_siswa: number;
    completed_daily_reports: number;
    total_daily_reports: number;
    completed_materi: number;
    total_materi: number;
  };
  recent_reports: {
    id: number;
    title: string;
    class: string;
    siswa_name: string;
    time: string;
    is_final: boolean;
    status: string;
  }[];
}

export interface GuruAttendanceItem {
  id: number;
  tanggal: string;
  check_in: string | null;
  check_out: string | null;
  catatan: string | null;
}

export interface GuruAttendanceData {
  today_attendance: GuruAttendanceItem | null;
  recent_attendance: GuruAttendanceItem[];
  current_time: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  month?: number;
  year?: number;
}

export type ApiResponse<T> =
  | {
      ok: true;
      status: number;
      data: T;
    }
  | {
      ok: false;
      status: number;
      code: string;
      message: string;
      email?: string;
      fieldErrors: Record<string, string[]>;
    };
