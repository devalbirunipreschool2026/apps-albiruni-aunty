import { useLocalSearchParams } from "expo-router";
import { RaporDetailScreen } from "@/features/rapor/rapor-detail-screen";

export default function RaporDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RaporDetailScreen raporId={Number.parseInt(id ?? "0", 10)} />;
}
