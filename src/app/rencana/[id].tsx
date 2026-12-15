import { useLocalSearchParams } from "expo-router";
import { LessonPlanDetailScreen } from "@/features/lesson-plan/lesson-plan-detail-screen";

export default function LessonPlanDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LessonPlanDetailScreen planId={Number.parseInt(id ?? "0", 10)} />;
}
