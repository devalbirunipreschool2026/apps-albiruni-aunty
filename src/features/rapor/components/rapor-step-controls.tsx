import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { RAPOR_FORM_STEPS } from "@/features/rapor/rapor-schemas";
import { AppButton } from "@/shared/ui/app-button";
import { useAppTheme } from "@/shared/ui/theme";

export function RaporStepStrip({
  stepIndex,
  onSelectStep,
}: {
  stepIndex: number;
  onSelectStep: (idx: number) => void;
}) {
  const theme = useAppTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.stepStrip, { gap: theme.spacing.xs }]}
    >
      {RAPOR_FORM_STEPS.map((label, idx) => {
        const active = stepIndex === idx;
        return (
          <Pressable
            key={label}
            onPress={() => onSelectStep(idx)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[
              styles.stepPill,
              {
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.pill,
                borderWidth: theme.borderWidths.hairline,
                paddingHorizontal: theme.spacing.md,
                backgroundColor: active ? theme.primary : theme.card,
                borderColor: active ? theme.primary : theme.border,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.label,
                theme.typography.tabular,
                { color: active ? theme.primaryText : theme.text },
              ]}
            >
              {idx + 1}. {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function RaporStepFooter({
  stepIndex,
  isEdit,
  saving,
  onPrev,
  onNext,
  onSave,
}: {
  stepIndex: number;
  isEdit: boolean;
  saving: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSave: () => void;
}) {
  const theme = useAppTheme();

  return (
    <View style={[styles.navRow, { gap: theme.spacing.sm }]}>
      {stepIndex > 0 ? (
        <AppButton
          label="Sebelumnya"
          variant="outline"
          pill
          icon={<ChevronLeft size={theme.iconSize.sm} color={theme.text} />}
          onPress={onPrev}
          style={styles.flexOne}
        />
      ) : null}

      {stepIndex < RAPOR_FORM_STEPS.length - 1 ? (
        <AppButton
          label="Lanjut"
          variant="primary"
          pill
          elevated
          icon={
            <ChevronRight size={theme.iconSize.sm} color={theme.primaryText} />
          }
          onPress={onNext}
          style={styles.flexOne}
        />
      ) : (
        <AppButton
          label={isEdit ? "Simpan Perubahan Rapor" : "Simpan Draft Rapor"}
          variant="teal"
          pill
          elevated
          loading={saving}
          onPress={onSave}
          style={styles.flexOne}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stepStrip: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepPill: {
    justifyContent: "center",
    alignItems: "center",
  },
  navRow: {
    flexDirection: "row",
  },
  flexOne: {
    flex: 1,
  },
});
