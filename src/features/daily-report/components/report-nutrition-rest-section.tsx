import { Controller, type Control } from "react-hook-form";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import {
  portionOptions,
  type DailyReportFormValues,
} from "@/features/daily-report/daily-report-schemas";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface ReportNutritionRestSectionProps {
  control: Control<DailyReportFormValues>;
  tidurSiang: boolean;
}

interface MealGroupProps {
  control: Control<DailyReportFormValues>;
  label: string;
  textName: "sarapan_pagi" | "makan_siang" | "snack_sore";
  statusName: "sarapan_status" | "makan_siang_status" | "snack_status";
}

function MealGroup({ control, label, textName, statusName }: MealGroupProps) {
  const theme = useAppTheme();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Controller
        control={control}
        name={textName}
        render={({ field: { onChange, value } }) => (
          <AppInput label={label} value={value} onChangeText={onChange} />
        )}
      />
      <Controller
        control={control}
        name={statusName}
        render={({ field: { onChange, value } }) => (
          <View style={[styles.chipGrid, { gap: theme.spacing.sm }]}>
            {portionOptions.map((opt) => {
              const selected = value === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => onChange(opt.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={[
                    styles.chip,
                    {
                      minHeight: theme.touchTarget.min,
                      borderRadius: theme.radii.sm,
                      borderWidth: theme.borderWidths.hairline,
                      paddingHorizontal: theme.spacing.md,
                      backgroundColor: selected ? theme.primary : theme.muted,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.caption,
                      {
                        color: selected ? theme.primaryText : theme.text,
                        fontFamily: theme.fontFamily.sansBold,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      />
    </View>
  );
}

export function ReportNutritionRestSection({
  control,
  tidurSiang,
}: ReportNutritionRestSectionProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Makan, Minum, & Istirahat">
      <MealGroup
        control={control}
        label="Sarapan Pagi"
        textName="sarapan_pagi"
        statusName="sarapan_status"
      />
      <MealGroup
        control={control}
        label="Makan Siang"
        textName="makan_siang"
        statusName="makan_siang_status"
      />
      <MealGroup
        control={control}
        label="Snack Sore"
        textName="snack_sore"
        statusName="snack_status"
      />

      <Controller
        control={control}
        name="minum_air_putih"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Minum Air Putih"
            value={value}
            onChangeText={onChange}
            placeholder="Contoh: 3 gelas"
          />
        )}
      />

      <Controller
        control={control}
        name="minum_susu"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Minum Susu"
            value={value}
            onChangeText={onChange}
            placeholder="Contoh: 2 botol"
          />
        )}
      />

      <Controller
        control={control}
        name="tidur_siang"
        render={({ field: { onChange, value } }) => (
          <View
            style={[
              styles.switchRow,
              { minHeight: theme.touchTarget.min },
            ]}
          >
            <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
              Tidur Siang
            </Text>
            <Switch value={value} onValueChange={onChange} />
          </View>
        )}
      />

      {tidurSiang ? (
        <Controller
          control={control}
          name="tidur_siang_durasi"
          render={({ field: { onChange, value } }) => (
            <AppInput
              label="Durasi Tidur Siang"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
      ) : null}

      <Controller
        control={control}
        name="bak"
        render={({ field: { onChange, value } }) => (
          <View
            style={[
              styles.switchRow,
              { minHeight: theme.touchTarget.min },
            ]}
          >
            <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
              Buang Air Kecil (BAK)
            </Text>
            <Switch value={value} onValueChange={onChange} />
          </View>
        )}
      />

      <Controller
        control={control}
        name="bak_frekuensi"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Frekuensi BAK"
            value={value}
            onChangeText={onChange}
            keyboardType="number-pad"
          />
        )}
      />

      <Controller
        control={control}
        name="bab"
        render={({ field: { onChange, value } }) => (
          <View
            style={[
              styles.switchRow,
              { minHeight: theme.touchTarget.min },
            ]}
          >
            <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
              Buang Air Besar (BAB)
            </Text>
            <Switch value={value} onValueChange={onChange} />
          </View>
        )}
      />

      <Controller
        control={control}
        name="bab_frekuensi"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Frekuensi BAB"
            value={value}
            onChangeText={onChange}
            keyboardType="number-pad"
          />
        )}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  chip: {
    justifyContent: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
