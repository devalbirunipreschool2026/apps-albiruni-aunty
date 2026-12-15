import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Bell, CircleHelp } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getInitials } from "@/features/attendance/attendance-formatters";
import { useAuth } from "@/features/auth/auth-context";
import { useUnreadNotificationCountQuery } from "@/features/notifications/use-notifications";
import { useAppTheme } from "@/shared/ui/theme";
import { useProductTour } from "@/shared/ui/tour/tour-context";

interface HeaderIconActionsProps {
  hideProfile?: boolean;
  hideNotifications?: boolean;
}

export function HeaderIconActions({
  hideProfile = false,
  hideNotifications = false,
}: HeaderIconActionsProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const { user } = useAuth();
  const { replayCurrentScreenTour } = useProductTour();
  const unreadQuery = useUnreadNotificationCountQuery(
    Boolean(user) && !hideNotifications
  );

  const unreadCount = unreadQuery.data ?? 0;
  const fullName = user?.guru?.nama_lengkap ?? user?.name ?? "Aunty Al-Biruni";
  const initials = getInitials(fullName);
  const avatarUrl = user?.guru?.foto_url;

  const handleReplayTour = () => {
    void Haptics.selectionAsync();
    void replayCurrentScreenTour();
  };

  const handleOpenNotifications = () => {
    void Haptics.selectionAsync();
    router.push("/notifications");
  };

  const handleOpenProfile = () => {
    void Haptics.selectionAsync();
    router.push("/profile");
  };

  return (
    <View style={[styles.container, { gap: theme.spacing.xxs }]}>
      {!hideNotifications ? (
        <Pressable
          onPress={handleOpenNotifications}
          hitSlop={theme.touchTarget.hitSlop}
          accessibilityRole="button"
          accessibilityLabel={`Kotak masuk notifikasi${unreadCount > 0 ? `, ${unreadCount} belum dibaca` : ""}`}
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
          <Bell size={theme.iconSize.sm} color={theme.primary} />
          {unreadCount > 0 ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.redText,
                  borderRadius: theme.radii.pill,
                  paddingHorizontal: theme.spacing.xxs,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: theme.primaryText,
                    fontFamily: theme.fontFamily.sansBold,
                  },
                ]}
              >
                {unreadCount > 9 ? "9+" : String(unreadCount)}
              </Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}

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
            styles.avatarButton,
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
  },
  avatarButton: {
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 10,
    lineHeight: 12,
  },
});
