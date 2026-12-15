export function extractNotificationId(
  data?: Record<string, unknown> | null
): number | null {
  if (!data) {
    return null;
  }
  const raw = data.notification_id;
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) {
    return raw;
  }
  if (typeof raw === "string") {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return null;
}

export function resolveNotificationTargetRoute(
  targetUrl?: string | null,
  data?: Record<string, unknown> | null
): string | null {
  const candidate =
    typeof targetUrl === "string" && targetUrl.trim().length > 0
      ? targetUrl.trim()
      : typeof data?.target_url === "string" && data.target_url.trim().length > 0
        ? data.target_url.trim()
        : typeof data?.url === "string" && data.url.trim().length > 0
          ? data.url.trim()
          : "";

  if (!candidate) {
    return null;
  }

  const dailyDetailMatch = candidate.match(/\/guru\/daily-reports?\/(\d+)/);
  if (dailyDetailMatch) {
    return `/daily-report/${dailyDetailMatch[1]}`;
  }

  if (candidate.includes("/guru/daily-report")) {
    return "/(tabs)/daily-reports";
  }

  const raporDetailMatch = candidate.match(/\/guru\/rapors?\/(\d+)/);
  if (raporDetailMatch) {
    return `/rapor/${raporDetailMatch[1]}`;
  }

  if (candidate.includes("/guru/rapor")) {
    return "/(tabs)/rapors";
  }

  if (candidate.includes("/guru/absensi")) {
    return "/(tabs)/absensi";
  }

  const rencanaDetailMatch = candidate.match(/\/guru\/rencana[^/]*\/(\d+)/);
  if (rencanaDetailMatch) {
    return `/rencana/${rencanaDetailMatch[1]}`;
  }

  if (candidate.includes("/guru/rencana")) {
    return "/(tabs)/rencana";
  }

  if (candidate.includes("/notifications")) {
    return "/notifications";
  }

  return "/notifications";
}
