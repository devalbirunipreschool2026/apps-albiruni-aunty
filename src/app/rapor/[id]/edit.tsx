import { useLocalSearchParams } from "expo-router";
import { RaporFormScreen } from "@/features/rapor/rapor-form-screen";

export default function EditRaporRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RaporFormScreen raporId={Number.parseInt(id ?? "0", 10)} />;
}
