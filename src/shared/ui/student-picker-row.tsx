import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

interface StudentPickerRowProps {
  namaLengkap: string;
  namaPanggilan: string | null;
  kelasLabel?: string;
  fotoUrl?: string | null;
  selected: boolean;
  onPress: () => void;
}

function getStudentInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "S";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function StudentPickerRow({
  namaLengkap,
  namaPanggilan,
  kelasLabel,
  fotoUrl,
  selected,
  onPress,
}: StudentPickerRowProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.row,
        {
          minHeight: theme.touchTarget.min,
          borderRadius: theme.radii.md,
          borderWidth: theme.borderWidths.hairline,
          borderColor: selected ? theme.primary : theme.border,
          backgroundColor: selected ? theme.cardSky : theme.muted,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          gap: theme.spacing.md,
        },
      ]}
    >
      {fotoUrl ? (
        <Image
          source={{ uri: fotoUrl }}
          style={{
            width: theme.touchTarget.min,
            height: theme.touchTarget.min,
            borderRadius: theme.radii.pill,
          }}
          contentFit="cover"
          accessibilityLabel={`Foto ${namaLengkap}`}
        />
      ) : (
        <View
          style={[
            styles.avatarBox,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.surface,
              borderColor: theme.cardSkyBorder,
              borderWidth: theme.borderWidths.hairline,
            },
          ]}
        >
          <Text style={[theme.typography.label, { color: theme.primary }]}>
            {getStudentInitials(namaLengkap)}
          </Text>
        </View>
      )}

      <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
        <Text
          style={[
            theme.typography.bodyStrong,
            { color: selected ? theme.primary : theme.text },
          ]}
        >
          {namaLengkap}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
          {namaPanggilan ? `${namaPanggilan} · ` : ""}
          {kelasLabel ?? "Kelas"}
        </Text>
      </View>

      {selected ? (
        <Check size={theme.iconSize.sm} color={theme.primary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  avatarBox: { alignItems: "center", justifyContent: "center" },
  flexOne: { flex: 1 },
});
