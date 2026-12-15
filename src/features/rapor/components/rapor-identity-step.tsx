import { ChevronDown, Users } from "lucide-react-native";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { RaporFormValues } from "@/features/rapor/rapor-schemas";
import type { RaporFormOptions } from "@/shared/api/types";
import { AppInput } from "@/shared/ui/app-input";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

type StudentOption = RaporFormOptions["siswa_list"][number];

interface RaporIdentityStepProps {
  control: Control<RaporFormValues>;
  errors: FieldErrors<RaporFormValues>;
  students: StudentOption[];
  selectedSiswaId: number;
  semester: number;
  isEdit: boolean;
  onOpenStudentPicker: () => void;
}

export function RaporIdentityStep({
  control,
  errors,
  students,
  selectedSiswaId,
  semester,
  isEdit,
  onOpenStudentPicker,
}: RaporIdentityStepProps) {
  const theme = useAppTheme();
  const selectedStudent = students.find((s) => s.id === selectedSiswaId);

  return (
    <SectionCard title="1. Identitas Rapor" tone="sky">
      <View style={styles.semesterRow}>
        <Text style={[theme.typography.label, { color: theme.textMuted }]}>
          Periode Penilaian
        </Text>
        <StatusPill label={`Semester ${semester}`} tone="emerald" />
      </View>

      <View style={{ gap: theme.spacing.xs }}>
        <Text style={[theme.typography.label, { color: theme.text }]}>
          Nama Siswa
        </Text>
        <Pressable
          disabled={isEdit}
          onPress={onOpenStudentPicker}
          accessibilityRole="button"
          accessibilityLabel="Pilih siswa rapor"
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
                : "Pilih siswa kelas"}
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

      <Controller
        control={control}
        name="guru_kelas"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Aunty Kelas"
            value={value}
            onChangeText={onChange}
            error={errors.guru_kelas?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="tahun_ajaran"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Tahun Ajaran"
            value={value}
            onChangeText={onChange}
            editable={!isEdit}
            error={errors.tahun_ajaran?.message}
          />
        )}
      />
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  semesterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
