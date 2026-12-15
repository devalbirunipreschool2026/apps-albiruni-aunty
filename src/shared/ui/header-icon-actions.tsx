import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { CircleHelp } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getInitials } from "@/features/attendance/attendance-formatters";
import { useAuth } from "@/features/auth/auth-context";
import { useAppTheme } from "@/shared/ui/theme";
import { useProductTour } from "@/shared/ui/tour/tour-context";

interface HeaderIconActionsProps {
  hideProfile?: boolean;
}

export function HeaderIconActions({
  hideProfile = false,
}: HeaderIconActionsProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const { user } = useAuth();
  const { replayCurrentScreenTour } = useProductTour();

  const fullName = user?.guru?.nama_lengkap ?? user?.name ?? "Aunty Al-Biruni";
  const initials = getInitials(fullName);
  const avatarUrl = user?.guru?.foto_url;

  const handleReplayTour = () => {
    void Haptics.selectionAsync();
    void replayCurrentScreenTour();
  };

  const handleOpenProfile = () => {
    void Haptics.selectionAsync();
    router.push("/profile");
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.xs }]}>
      <Pressable
        onPress={handleReplayTour}
        hitSlop={theme.touchTarget.hitSlop}
        accessibilityRole="button"
        accessibilityLabel="Ulangi panduan halaman"
        style={({ pressed }) => [
          styles.iconButton,
          {
            width: theme.touchTarget.min,
            height: theme.touchTarget.min,
            borderRadius: theme.radii.pill,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: theme.borderWidths.hairline,
            opacity: pressed ? theme.motion.pressOpacity : 1,
          },
        ]}
      >
        <CircleHelp size={theme.iconSize.sm} color={theme.primary} />
      </Pressable>

      {!hideProfile ? (
        <Pressable
          onPress={handleOpenProfile}
          hitSlop={theme.touchTarget.hitSlop}
          accessibilityRole="button"
          accessibilityLabel="Buka halaman profil Aunty"
          style={({ pressed }) => [
            styles.iconButton,
            {
              width: theme.touchTarget.min,
              height: theme.touchTarget.min,
              borderRadius: theme.radii.pill,
              backgroundColor: avatarUrl ? theme.surface : theme.primary,
              borderColor: theme.border,
              borderWidth: theme.borderWidths.hairline,
              opacity: pressed ? theme.motion.pressOpacity : 1,
            },
          ]}
        >
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              style={styles.avatarImage}
              contentFit="cover"
              accessibilityLabel="Foto profil Aunty"
            />
          ) : (
            <Text
              style={[
                theme.typography.label,
                {
                  color: theme.primaryText,
                  fontFamily: theme.fontFamily.sansBold,
                },
              ]}
            >
              {initials}
            </Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
});
