import type { GuruAttendanceItem } from "@/shared/api/types";

export function getAuntyDisplayTitle(fullName: string | undefined): string {
  const trimmed = fullName?.trim();
  if (!trimmed) {
    return "Aunty Al-Biruni";
  }
  const firstWord = trimmed.split(/\s+/)[0] ?? trimmed;
  if (firstWord.toLowerCase() === "aunty") {
    return trimmed;
  }
  return `Aunty ${firstWord}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "AB";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function getAttendanceErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export function getAttendanceBadge(today: GuruAttendanceItem | null): {
  label: string;
  pillLabel: string;
  tone: "amber" | "emerald" | "neutral";
  subtitle: string;
} {
  if (!today?.check_in) {
    return {
      label: "Belum Check-in",
      pillLabel: "Belum Check-in",
      tone: "amber",
      subtitle: "Catat kehadiran pagi sebelum mulai kelas",
    };
  }
  if (!today.check_out) {
    return {
      label: `Hadir ${today.check_in} WIB`,
      pillLabel: "Sedang Bertugas",
      tone: "emerald",
      subtitle: "Sedang bertugas mendampingi siswa",
    };
  }
  return {
    label: `Selesai ${today.check_out} WIB`,
    pillLabel: "Sudah Pulang",
    tone: "neutral",
    subtitle: `Masuk ${today.check_in} · Pulang ${today.check_out}`,
  };
}
