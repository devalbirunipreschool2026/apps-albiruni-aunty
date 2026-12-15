import { useLocalSearchParams } from "expo-router";
import { DailyReportFormScreen } from "@/features/daily-report/daily-report-form-screen";

export default function EditDailyReportRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <DailyReportFormScreen reportId={Number.parseInt(id ?? "0", 10)} />;
}
