import { ChevronDown, Users } from "lucide-react-native";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DailyReportFormValues } from "@/features/daily-report/daily-report-schemas";
import type { DailyReportFormOptions } from "@/shared/api/types";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

type StudentOption = DailyReportFormOptions["siswa_list"][number];

interface ReportStudentDateSectionProps {
  control: Control<DailyReportFormValues>;
  errors: FieldErrors<DailyReportFormValues>;
  students: StudentOption[];
  selectedSiswaId: number;
  tanggal: string;
  isEdit: boolean;
  onOpenStudentPicker: () => void;
}

export function ReportStudentDateSection({
  control,
  errors,
  students,
  selectedSiswaId,
  tanggal,
  isEdit,
  onOpenStudentPicker,
}: ReportStudentDateSectionProps) {
  const theme = useAppTheme();
  const selectedStudent = students.find((s) => s.id === selectedSiswaId);

  return (
    <SectionCard title="Siswa & Tanggal Laporan" tone="sky">
      {students.length === 0 && !isEdit ? (
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Tidak ada siswa hadir tanpa daily report untuk tanggal {tanggal}.
        </Text>
      ) : (
        <View style={{ gap: theme.spacing.xs }}>
          <Text style={[theme.typography.label, { color: theme.text }]}>
            Nama Siswa
          </Text>
          <Pressable
            disabled={isEdit}
            onPress={onOpenStudentPicker}
            accessibilityRole="button"
            accessibilityLabel="Pilih siswa hadir"
            style={({ pressed }) => [
              styles.selectorRow,
              {
                minHeight: theme.touchTarget.input,
                borderRadius: theme.radii.md,
                borderWidth: theme.borderWidths.hairline,
                borderColor: errors.siswa_id ? theme.redText : theme.border,
                backgroundColor: theme.surface,
                paddingHorizontal: theme.spacing.md,
                gap: theme.spacing.sm,
                opacity: isEdit
                  ? theme.motion.disabledOpacity
                  : pressed
                    ? theme.motion.pressOpacity
                    : 1,
              },
            ]}
          >
            <Users size={theme.iconSize.sm} color={theme.primary} />
            <View style={styles.flexOne}>
              <Text
                style={[theme.typography.bodyStrong, { color: theme.text }]}
                numberOfLines={1}
              >
                {selectedStudent
                  ? selectedStudent.nama_lengkap
                  : "Pilih siswa hadir hari ini"}
              </Text>
              {selectedStudent?.kelas?.nama_kelas ? (
                <Text
                  style={[theme.typography.caption, { color: theme.textMuted }]}
                >
                  {selectedStudent.kelas.nama_kelas}
                </Text>
              ) : null}
            </View>
            {!isEdit ? (
              <ChevronDown size={theme.iconSize.sm} color={theme.textMuted} />
            ) : null}
          </Pressable>
          {errors.siswa_id?.message ? (
            <Text style={[theme.typography.caption, { color: theme.redText }]}>
              {errors.siswa_id.message}
            </Text>
          ) : null}
        </View>
      )}

      <Controller
        control={control}
        name="tanggal"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Tanggal Laporan (YYYY-MM-DD)"
            value={value}
            onChangeText={onChange}
            editable={!isEdit}
            error={errors.tanggal?.message}
          />
        )}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  selectorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
