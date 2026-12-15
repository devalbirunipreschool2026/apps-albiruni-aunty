import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { monthNames } from "@/features/daily-report/daily-report-schemas";
import { AppButton } from "@/shared/ui/app-button";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { useAppTheme } from "@/shared/ui/theme";

interface PeriodPickerSheetProps {
  visible: boolean;
  month: number;
  year: number;
  onClose: () => void;
  onApply: (nextMonth: number, nextYear: number) => void;
}

export function PeriodPickerSheet({
  visible,
  month,
  year,
  onClose,
  onApply,
}: PeriodPickerSheetProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [draftMonth, setDraftMonth] = useState(month);
  const [draftYear, setDraftYear] = useState(year);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        setDraftMonth(month);
        setDraftYear(year);
        sheetRef.current?.present();
      }, 0);
      return () => clearTimeout(timer);
    }
    sheetRef.current?.dismiss();
    return undefined;
  }, [visible, month, year]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      enableDynamicSizing
      enablePanDownToClose
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      onDismiss={onClose}
      backgroundStyle={{
        backgroundColor: theme.card,
        borderTopLeftRadius: theme.radii.xl,
        borderTopRightRadius: theme.radii.xl,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.border,
      }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{
          paddingLeft: Math.max(layout.gutter, insets.left),
          paddingRight: Math.max(layout.gutter, insets.right),
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.spacing.xxl + insets.bottom,
          gap: theme.spacing.lg,
        }}
      >
        <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
          Pilih Periode Laporan
        </Text>

        <View style={[styles.yearRow, { gap: theme.spacing.md }]}>
          <Pressable
            onPress={() => setDraftYear((y) => y - 1)}
            accessibilityRole="button"
            accessibilityLabel="Tahun sebelumnya"
            style={[
              styles.yearBtn,
              {
                minWidth: theme.touchTarget.min,
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: theme.border,
                backgroundColor: theme.muted,
              },
            ]}
          >
            <ChevronLeft size={theme.iconSize.sm} color={theme.text} />
          </Pressable>

          <Text
            style={[
              theme.typography.statValue,
              theme.typography.tabular,
              { color: theme.text },
            ]}
          >
            {draftYear}
          </Text>

          <Pressable
            onPress={() => setDraftYear((y) => y + 1)}
            accessibilityRole="button"
            accessibilityLabel="Tahun berikutnya"
            style={[
              styles.yearBtn,
              {
                minWidth: theme.touchTarget.min,
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: theme.border,
                backgroundColor: theme.muted,
              },
            ]}
          >
            <ChevronRight size={theme.iconSize.sm} color={theme.text} />
          </Pressable>
        </View>

        <View style={[styles.monthGrid, { gap: theme.spacing.sm }]}>
          {monthNames.map((name, idx) => {
            const monthNum = idx + 1;
            const selected = draftMonth === monthNum;
            return (
              <Pressable
                key={name}
                onPress={() => setDraftMonth(monthNum)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[
                  styles.monthPill,
                  {
                    minHeight: theme.touchTarget.min,
                    borderRadius: theme.radii.md,
                    borderWidth: theme.borderWidths.hairline,
                    borderColor: selected ? theme.primary : theme.border,
                    backgroundColor: selected ? theme.primary : theme.muted,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <Text
                  style={[
                    theme.typography.label,
                    { color: selected ? theme.primaryText : theme.text },
                  ]}
                >
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <AppButton
          label="Terapkan Periode"
          variant="primary"
          pill
          onPress={() => {
            onApply(draftMonth, draftYear);
            sheetRef.current?.dismiss();
          }}
        />
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  yearRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  yearBtn: {
    alignItems: "center",
    justifyContent: "center",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  monthPill: {
    flexGrow: 1,
    flexBasis: "28%",
    alignItems: "center",
    justifyContent: "center",
  },
});
