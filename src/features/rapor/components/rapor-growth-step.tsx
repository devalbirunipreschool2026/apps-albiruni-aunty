import {
  Controller,
  useFieldArray,
  type Control,
  type FieldErrors,
} from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import type { RaporFormValues } from "@/features/rapor/rapor-schemas";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface RaporGrowthStepProps {
  control: Control<RaporFormValues>;
  errors: FieldErrors<RaporFormValues>;
}

export function RaporGrowthStep({ control, errors }: RaporGrowthStepProps) {
  const theme = useAppTheme();
  const { fields } = useFieldArray({
    control,
    name: "pertumbuhan",
  });

  return (
    <SectionCard title="2. Pertumbuhan Bulanan (WHO)" tone="mint">
      <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
        Rentang validasi WHO: BB 2-50 kg, TB 40-150 cm, LK 30-65 cm (opsional jika
        belum diukur).
      </Text>

      <View style={{ gap: theme.spacing.md }}>
        {fields.map((fieldItem, idx) => {
          const rowErrors = errors.pertumbuhan?.[idx];
          return (
            <View
              key={fieldItem.id}
              style={{
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: theme.border,
                backgroundColor: theme.surface,
                padding: theme.spacing.md,
                gap: theme.spacing.sm,
              }}
            >
              <Text
                style={[
                  theme.typography.cardTitle,
                  theme.typography.tabular,
                  { color: theme.text },
                ]}
              >
                Bulan ke-{fieldItem.bulan}
              </Text>

              <View style={[styles.threeCols, { gap: theme.spacing.sm }]}>
                <View style={styles.flexOne}>
                  <Controller
                    control={control}
                    name={`pertumbuhan.${idx}.berat_badan`}
                    render={({ field: { onChange, value } }) => (
                      <AppInput
                        label="BB (kg)"
                        value={value}
                        keyboardType="decimal-pad"
                        onChangeText={onChange}
                        error={rowErrors?.berat_badan?.message}
                      />
                    )}
                  />
                </View>

                <View style={styles.flexOne}>
                  <Controller
                    control={control}
                    name={`pertumbuhan.${idx}.tinggi_badan`}
                    render={({ field: { onChange, value } }) => (
                      <AppInput
                        label="TB (cm)"
                        value={value}
                        keyboardType="decimal-pad"
                        onChangeText={onChange}
                        error={rowErrors?.tinggi_badan?.message}
                      />
                    )}
                  />
                </View>

                <View style={styles.flexOne}>
                  <Controller
                    control={control}
                    name={`pertumbuhan.${idx}.lingkar_kepala`}
                    render={({ field: { onChange, value } }) => (
                      <AppInput
                        label="LK (cm)"
                        value={value}
                        keyboardType="decimal-pad"
                        onChangeText={onChange}
                        error={rowErrors?.lingkar_kepala?.message}
                      />
                    )}
                  />
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  threeCols: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  flexOne: {
    flex: 1,
  },
});
