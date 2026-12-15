import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  resolveAspectTemplateText,
  type RaporFormValues,
} from "@/features/rapor/rapor-schemas";
import type { RaporFormOptions } from "@/shared/api/types";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface RaporDevelopmentStepProps {
  control: Control<RaporFormValues>;
  setValue: UseFormSetValue<RaporFormValues>;
  options: RaporFormOptions;
  siswaId: number;
}

export function RaporDevelopmentStep({
  control,
  setValue,
  options,
  siswaId,
}: RaporDevelopmentStepProps) {
  const theme = useAppTheme();
  const { fields } = useFieldArray({
    control,
    name: "perkembangan",
  });
  const watchedRows = useWatch({ control, name: "perkembangan" }) ?? [];
  const statusCodes = Object.keys(options.status_list);

  return (
    <SectionCard title="3. Penilaian 7 Aspek Perkembangan" tone="butter">
      <View style={{ gap: theme.spacing.md }}>
        {fields.map((fieldItem, idx) => {
          const currentStatus = watchedRows[idx]?.status ?? fieldItem.status;
          const aspectLabel =
            options.aspek_list[fieldItem.aspek] ?? fieldItem.aspek;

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
              <Text style={[theme.typography.cardTitle, { color: theme.text }]}>
                {aspectLabel}
              </Text>

              <View style={[styles.chipGrid, { gap: theme.spacing.sm }]}>
                {statusCodes.map((code) => {
                  const active = currentStatus === code;
                  return (
                    <Pressable
                      key={code}
                      onPress={() => {
                        setValue(`perkembangan.${idx}.status`, code, {
                          shouldDirty: true,
                        });
                        const filled = resolveAspectTemplateText(
                          options,
                          siswaId,
                          fieldItem.aspek,
                          code
                        );
                        if (filled) {
                          setValue(`perkembangan.${idx}.narasi`, filled, {
                            shouldDirty: true,
                          });
                        }
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.chip,
                        {
                          minHeight: theme.touchTarget.min,
                          borderRadius: theme.radii.sm,
                          borderWidth: theme.borderWidths.hairline,
                          paddingHorizontal: theme.spacing.md,
                          backgroundColor: active ? theme.teal : theme.muted,
                          borderColor: active ? theme.teal : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          theme.typography.caption,
                          {
                            color: active ? theme.tealText : theme.text,
                            fontFamily: theme.fontFamily.sansBold,
                          },
                        ]}
                      >
                        {code}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Controller
                control={control}
                name={`perkembangan.${idx}.narasi`}
                render={({ field: { onChange, value } }) => (
                  <AppInput
                    label="Narasi Perkembangan"
                    value={value}
                    multiline
                    onChangeText={onChange}
                  />
                )}
              />
            </View>
          );
        })}
      </View>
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
});
