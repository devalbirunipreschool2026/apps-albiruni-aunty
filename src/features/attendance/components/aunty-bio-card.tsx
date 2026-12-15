import { StyleSheet, Text, View } from "react-native";
import type { AuthUser } from "@/shared/api/types";
import { useAppTheme } from "@/shared/ui/theme";

interface AuntyBioCardProps {
  user: AuthUser | null;
}

export function AuntyBioCard({ user }: AuntyBioCardProps) {
  const theme = useAppTheme();
  const isPendamping = Boolean(user?.guru?.guru_utama_id);
  const kelas = user?.guru?.kelas;

  const rows = [
    {
      label: "Nama Lengkap",
      value: user?.guru?.nama_lengkap ?? user?.name ?? "-",
    },
    { label: "NIP", value: user?.guru?.nip || "-" },
    { label: "Email Sekolah", value: user?.email ?? "-" },
    { label: "No. HP", value: user?.nohp || "-" },
    {
      label: "Peran",
      value: isPendamping ? "Aunty Pendamping" : "Aunty Utama",
    },
    {
      label: "Kelas Ampuan",
      value: kelas ? `${kelas.nama_kelas} (${kelas.kategori})` : "-",
    },
  ];

  return (
    <View
      style={{
        backgroundColor: theme.muted,
        borderColor: theme.border,
        borderWidth: theme.borderWidths.hairline,
        borderRadius: theme.radii.lg,
        padding: theme.spacing.md,
        gap: theme.spacing.xs,
      }}
    >
      <Text style={[theme.typography.cardTitle, { color: theme.text }]}>
        Data Diri Aunty
      </Text>
      {rows.map((row, index) => (
        <View
          key={row.label}
          style={[
            styles.bioRow,
            {
              paddingVertical: theme.spacing.xs,
              borderBottomWidth:
                index < rows.length - 1 ? theme.borderWidths.hairline : 0,
              borderBottomColor: theme.border,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
            {row.label}
          </Text>
          <Text
            style={[
              theme.typography.label,
              theme.typography.tabular,
              styles.valueText,
              { color: theme.text },
            ]}
            numberOfLines={2}
          >
            {row.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bioRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  valueText: {
    flex: 1,
    textAlign: "right",
  },
});
