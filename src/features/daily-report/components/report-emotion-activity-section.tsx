import { Controller, type Control } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DailyReportFormValues } from "@/features/daily-report/daily-report-schemas";
import type { DailyReportFormOptions, EmosiOption } from "@/shared/api/types";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

interface ReportEmotionActivitySectionProps {
  control: Control<DailyReportFormValues>;
  emosis: EmosiOption[];
  selectedEmosiIds: number[];
  kegiatanHarian: DailyReportFormOptions["kegiatan_harian"];
  activityValue: string;
  onToggleEmosi: (id: number) => void;
  onAppendActivity: (nextActivity: string) => void;
}

export function ReportEmotionActivitySection({
  control,
  emosis,
  selectedEmosiIds,
  kegiatanHarian,
  activityValue,
  onToggleEmosi,
  onAppendActivity,
}: ReportEmotionActivitySectionProps) {
  const theme = useAppTheme();

  return (
    <SectionCard title="Emosi & Aktivitas Anak">
      <Controller
        control={control}
        name="mood"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Ringkasan Mood"
            value={value}
            onChangeText={onChange}
            placeholder="Contoh: Ceria dan aktif"
          />
        )}
      />

      <Text style={[theme.typography.label, { color: theme.text }]}>
        Indikator Emosi
      </Text>
      <View style={[styles.chipGrid, { gap: theme.spacing.sm }]}>
        {emosis.map((emosi) => {
          const active = selectedEmosiIds.includes(emosi.id);
          return (
            <Pressable
              key={emosi.id}
              onPress={() => onToggleEmosi(emosi.id)}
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
                  theme.typography.label,
                  { color: active ? theme.tealText : theme.text },
                ]}
              >
                {emosi.nama_emosi}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {kegiatanHarian.length > 0 ? (
        <View style={{ gap: theme.spacing.xs }}>
          <Text style={[theme.typography.label, { color: theme.textMuted }]}>
            Sisipkan Kegiatan Kelas Hari Ini:
          </Text>
          <View style={[styles.chipGrid, { gap: theme.spacing.sm }]}>
            {kegiatanHarian.map((kegiatan) => (
              <Pressable
                key={kegiatan.id}
                onPress={() =>
                  onAppendActivity(
                    activityValue
                      ? `${activityValue}, ${kegiatan.nama_aktivitas}`
                      : kegiatan.nama_aktivitas
                  )
                }
                accessibilityRole="button"
                style={[
                  styles.chip,
                  {
                    minHeight: theme.touchTarget.min,
                    borderRadius: theme.radii.sm,
                    borderWidth: theme.borderWidths.hairline,
                    paddingHorizontal: theme.spacing.md,
                    backgroundColor: theme.muted,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[theme.typography.label, { color: theme.text }]}>
                  + {kegiatan.nama_aktivitas}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <Controller
        control={control}
        name="activity"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Kegiatan Anak Hari Ini"
            value={value}
            onChangeText={onChange}
            multiline
            placeholder="Tuliskan kegiatan bermain dan belajar anak"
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
});
