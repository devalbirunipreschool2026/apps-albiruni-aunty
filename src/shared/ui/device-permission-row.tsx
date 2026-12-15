import {
  Bell,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  MapPin,
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { DevicePermissionKind } from "@/shared/lib/device-permissions";
import { useAppTheme } from "@/shared/ui/theme";

export interface PermissionItemMeta {
  kind: DevicePermissionKind;
  title: string;
  description: string;
}

export const DEVICE_PERMISSION_ITEMS: PermissionItemMeta[] = [
  {
    kind: "notification",
    title: "Push Notifikasi",
    description: "Menerima pengingat absensi, daily report, dan info sekolah.",
  },
  {
    kind: "camera",
    title: "Kamera",
    description: "Mengambil foto kegiatan siswa dan foto profil Aunty.",
  },
  {
    kind: "gallery",
    title: "Galeri Foto",
    description: "Memilih foto kegiatan dari penyimpanan perangkat.",
  },
  {
    kind: "location",
    title: "Lokasi GPS",
    description: "Mencatat titik lokasi saat melakukan check-in dan check-out.",
  },
];

interface DevicePermissionRowProps {
  item: PermissionItemMeta;
  granted: boolean;
  disabled: boolean;
  onPress: () => void;
}

export function DevicePermissionRow({
  item,
  granted,
  disabled,
  onPress,
}: DevicePermissionRowProps) {
  const theme = useAppTheme();
  const iconColor = granted ? theme.emeraldText : theme.primary;

  const icon =
    item.kind === "notification" ? (
      <Bell size={theme.iconSize.md} color={iconColor} />
    ) : item.kind === "camera" ? (
      <Camera size={theme.iconSize.md} color={iconColor} />
    ) : item.kind === "gallery" ? (
      <ImageIcon size={theme.iconSize.md} color={iconColor} />
    ) : (
      <MapPin size={theme.iconSize.md} color={iconColor} />
    );

  return (
    <Pressable
      disabled={granted || disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}: ${granted ? "Sudah diizinkan" : "Ketuk untuk izinkan"}`}
      style={[
        styles.permRow,
        {
          minHeight: theme.touchTarget.min,
          backgroundColor: granted ? theme.emeraldBg : theme.muted,
          borderColor: theme.border,
          borderWidth: theme.borderWidths.hairline,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
          gap: theme.spacing.sm,
        },
      ]}
    >
      {icon}
      <View style={styles.flexOne}>
        <Text
          style={[
            theme.typography.cardTitle,
            { color: granted ? theme.emeraldText : theme.text },
          ]}
        >
          {item.title}
        </Text>
        <Text
          style={[
            theme.typography.caption,
            { color: granted ? theme.emeraldText : theme.textMuted },
          ]}
        >
          {item.description}
        </Text>
      </View>
      {granted ? (
        <CheckCircle2 size={theme.iconSize.md} color={theme.emeraldText} />
      ) : (
        <Text style={[theme.typography.label, { color: theme.primary }]}>
          Izinkan
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  permRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
