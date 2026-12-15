import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useAuth } from "@/features/auth/auth-context";
import { BiometricLockScreen } from "@/features/auth/biometric-lock-screen";
import { markNotificationRead } from "@/features/notifications/notifications-api";
import {
  queryClient,
  queryKeys,
  useQueryFocusManager,
} from "@/shared/api/query-client";
import {
  extractNotificationId,
  resolveNotificationTargetRoute,
} from "@/shared/lib/notification-routing";
import { useNotificationDeepLink } from "@/shared/lib/push-notifications";
import { useStartupPermissionsPrompt } from "@/shared/lib/use-startup-permissions";
import { DevicePermissionsModal } from "@/shared/ui/device-permissions-modal";
import { useAppTheme } from "@/shared/ui/theme";

export function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
  const {
    user,
    loading,
    biometricLocked,
    biometricCapability,
    unlockWithBiometrics,
    signOut,
  } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const theme = useAppTheme();

  useQueryFocusManager();

  const { permissionsModalVisible, dismissPermissionsModal } =
    useStartupPermissionsPrompt(fontsReady && !loading && !biometricLocked);

  useNotificationDeepLink(
    (url, data) => {
      if (!user) {
        return;
      }
      const notifId = extractNotificationId(data);
      if (notifId) {
        void markNotificationRead(notifId).then(() =>
          queryClient.invalidateQueries({
            queryKey: queryKeys.notificationsRoot,
          })
        );
      }
      const destination = resolveNotificationTargetRoute(url, data);
      if (destination) {
        router.push(destination as never);
      }
    },
    () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notificationsRoot,
      });
    }
  );

  useEffect(() => {
    if (fontsReady && !loading) {
      void SplashScreen.hideAsync();
    }
  }, [fontsReady, loading]);

  useEffect(() => {
    if (!fontsReady || loading) {
      return;
    }
    const inAuthGroup = segments[0] === "(auth)";
    if (!user && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [fontsReady, user, loading, segments, router]);

  if (!fontsReady || loading) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (user && biometricLocked) {
    return (
      <BiometricLockScreen
        userName={user.guru?.nama_lengkap ?? user.name ?? "Aunty"}
        biometricLabel={biometricCapability.label}
        onUnlock={unlockWithBiometrics}
        onFallbackPasswordLogin={async () => {
          await signOut();
          router.replace("/(auth)/login");
        }}
      />
    );
  }

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
          headerTitleStyle: { fontFamily: theme.fontFamily.displaySemiBold },
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="daily-report/create"
          options={{ title: "Input Daily Report" }}
        />
        <Stack.Screen
          name="daily-report/[id]/index"
          options={{ title: "Detail Daily Report" }}
        />
        <Stack.Screen
          name="daily-report/[id]/edit"
          options={{ title: "Ubah Draft Daily Report" }}
        />
        <Stack.Screen
          name="rapor/create"
          options={{ title: "Buat Rapor Baru" }}
        />
        <Stack.Screen
          name="rapor/[id]/index"
          options={{ title: "Detail Rapor" }}
        />
        <Stack.Screen
          name="rapor/[id]/edit"
          options={{ title: "Ubah Draft Rapor" }}
        />
        <Stack.Screen
          name="rencana/[id]"
          options={{ title: "Detail Rencana Pembelajaran" }}
        />
        <Stack.Screen name="profile" options={{ title: "Profil Aunty" }} />
        <Stack.Screen
          name="notifications"
          options={{ title: "Kotak Masuk Notifikasi" }}
        />
      </Stack>

      <DevicePermissionsModal
        visible={permissionsModalVisible}
        onClose={dismissPermissionsModal}
      />
    </>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
