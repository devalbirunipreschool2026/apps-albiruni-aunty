import { Calendar, ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { monthNames } from "@/features/daily-report/daily-report-schemas";
import { useAppTheme } from "@/shared/ui/theme";

interface PeriodFilterBarProps {
  month: number;
  year: number;
  totalCount: number;
  showCount: boolean;
  onShiftMonth: (delta: number) => void;
  onOpenPicker: () => void;
}

export function PeriodFilterBar({
  month,
  year,
  totalCount,
  showCount,
  onShiftMonth,
  onOpenPicker,
}: PeriodFilterBarProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.filterBar,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          borderWidth: theme.borderWidths.hairline,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.xs,
          marginBottom: theme.spacing.md,
          gap: theme.spacing.xs,
        },
      ]}
    >
      <Pressable
        onPress={() => onShiftMonth(-1)}
        accessibilityRole="button"
        accessibilityLabel="Bulan sebelumnya"
        style={[
          styles.arrowBtn,
          {
            minWidth: theme.touchTarget.min,
            minHeight: theme.touchTarget.min,
            borderRadius: theme.radii.md,
            backgroundColor: theme.muted,
          },
        ]}
      >
        <ChevronLeft size={theme.iconSize.sm} color={theme.text} />
      </Pressable>

      <Pressable
        onPress={onOpenPicker}
        accessibilityRole="button"
        accessibilityLabel="Pilih bulan dan tahun laporan"
        style={[
          styles.periodButton,
          {
            minHeight: theme.touchTarget.min,
            borderRadius: theme.radii.md,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <Calendar size={theme.iconSize.sm} color={theme.primary} />
        <Text
          style={[
            theme.typography.bodyStrong,
            theme.typography.tabular,
            { color: theme.text },
          ]}
        >
          {monthNames[month - 1]} {year}
        </Text>
        {showCount ? (
          <View
            style={{
              backgroundColor: theme.cardSky,
              borderRadius: theme.radii.pill,
              paddingHorizontal: theme.spacing.sm,
              paddingVertical: theme.spacing.xxs,
            }}
          >
            <Text
              style={[
                theme.typography.caption,
                theme.typography.tabular,
                { color: theme.primary, fontFamily: theme.fontFamily.sansBold },
              ]}
            >
              {totalCount}
            </Text>
          </View>
        ) : null}
      </Pressable>

      <Pressable
        onPress={() => onShiftMonth(1)}
        accessibilityRole="button"
        accessibilityLabel="Bulan berikutnya"
        style={[
          styles.arrowBtn,
          {
            minWidth: theme.touchTarget.min,
            minHeight: theme.touchTarget.min,
            borderRadius: theme.radii.md,
            backgroundColor: theme.muted,
          },
        ]}
      >
        <ChevronRight size={theme.iconSize.sm} color={theme.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
  },
  arrowBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  periodButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
});
