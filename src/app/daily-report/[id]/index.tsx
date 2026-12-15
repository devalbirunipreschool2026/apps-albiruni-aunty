import { useLocalSearchParams } from "expo-router";
import { DailyReportDetailScreen } from "@/features/daily-report/daily-report-detail-screen";

export default function DailyReportDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DailyReportDetailScreen reportId={Number.parseInt(id ?? "0", 10)} />;
}
