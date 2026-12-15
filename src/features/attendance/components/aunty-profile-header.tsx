import { Image } from "expo-image";
import { Camera } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getInitials } from "@/features/attendance/attendance-formatters";
import { AppButton } from "@/shared/ui/app-button";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface AuntyProfileHeaderProps {
  displayName: string;
  isPendamping: boolean;
  kelasName?: string;
  avatarUrl: string | null;
  uploadingPhoto: boolean;
  onPhotoPress: () => void;
}

export function AuntyProfileHeader({
  displayName,
  isPendamping,
  kelasName,
  avatarUrl,
  uploadingPhoto,
  onPhotoPress,
}: AuntyProfileHeaderProps) {
  const theme = useAppTheme();
  const avatarSize = theme.touchTarget.tabBar + theme.spacing.sm;

  return (
    <View style={[styles.profileHeader, { gap: theme.spacing.sm }]}>
      <Pressable
        onPress={onPhotoPress}
        disabled={uploadingPhoto}
        hitSlop={theme.touchTarget.hitSlop}
        accessibilityRole="button"
        accessibilityLabel="Ubah foto profil Aunty"
        style={[
          styles.avatarCircle,
          {
            width: avatarSize,
            height: avatarSize,
            borderRadius: theme.radii.pill,
            backgroundColor: theme.cardSky,
            borderColor: theme.primary,
            borderWidth: theme.borderWidths.focus,
          },
        ]}
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.avatarImage}
            contentFit="cover"
            transition={theme.motion.fast}
          />
        ) : (
          <Text style={[theme.typography.heroTitle, { color: theme.primary }]}>
            {getInitials(displayName)}
          </Text>
        )}
      </Pressable>

      <View style={[styles.nameGroup, { gap: theme.spacing.xs }]}>
        <Text
          style={[
            theme.typography.screenTitle,
            styles.centeredText,
            { color: theme.text },
          ]}
        >
          {displayName}
        </Text>
        <View style={[styles.pillRow, { gap: theme.spacing.xs }]}>
          <StatusPill
            label={isPendamping ? "Aunty Pendamping" : "Aunty Utama"}
            tone={isPendamping ? "amber" : "emerald"}
          />
          {kelasName ? <StatusPill label={kelasName} tone="neutral" /> : null}
        </View>
      </View>

      <AppButton
        label={avatarUrl ? "Kelola Foto Profil" : "Unggah Foto Profil"}
        variant="outline"
        pill
        loading={uploadingPhoto}
        onPress={onPhotoPress}
        icon={<Camera size={theme.iconSize.xs} color={theme.primary} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    alignItems: "center",
  },
  avatarCircle: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  nameGroup: {
    alignItems: "center",
  },
  centeredText: {
    textAlign: "center",
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
});
