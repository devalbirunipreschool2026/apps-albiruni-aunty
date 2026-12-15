import {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
} from "@expo-google-fonts/fredoka";
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  Stack,
  useRouter,
  useSegments,
  type ErrorBoundaryProps,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Toaster } from "sonner-native";
import { AuthProvider, useAuth } from "@/features/auth/auth-context";
import { BiometricLockScreen } from "@/features/auth/biometric-lock-screen";
import {
  queryClient,
  useQueryFocusManager,
} from "@/shared/api/query-client";
import {
  requestNotificationPermissionOnStartup,
  useNotificationDeepLink,
} from "@/shared/lib/push-notifications";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { StateCard } from "@/shared/ui/state-card";
import { useAppTheme } from "@/shared/ui/theme";
import { ProductTourOverlay } from "@/shared/ui/tour/product-tour-overlay";
import { ProductTourProvider } from "@/shared/ui/tour/tour-context";

void SplashScreen.preventAutoHideAsync();

export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <ScreenShell scrollable={false}>
      <View style={styles.loader}>
        <StateCard
          variant="error"
          title="Terjadi kesalahan tampilan"
          description={
            error.message || "Silakan muat ulang layar untuk melanjutkan."
          }
          actionLabel="Muat Ulang"
          onAction={() => void retry()}
        />
      </View>
    </ScreenShell>
  );
}

function RootNavigator({ fontsReady }: { fontsReady: boolean }) {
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

  useNotificationDeepLink((url) => {
    if (!user || !url) {
      return;
    }
    if (url.includes("daily-report")) {
      router.push("/(tabs)/daily-reports");
    } else if (url.includes("rapor")) {
      router.push("/(tabs)/rapors");
    }
  });

  useEffect(() => {
    if (fontsReady && !loading) {
      void SplashScreen.hideAsync();
      const timer = setTimeout(() => {
        void requestNotificationPermissionOnStartup();
      }, 250);
      return () => clearTimeout(timer);
    }
    return undefined;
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
      <Stack.Screen name="rapor/create" options={{ title: "Buat Rapor Baru" }} />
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
    </Stack>
  );
}

function SafeAreaToaster() {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();
  return (
    <Toaster position="top-center" offset={insets.top + theme.spacing.sm} />
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_500Medium,
    Fredoka_600SemiBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  if (!fontsReady) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.flexOne}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
          <AuthProvider>
            <ProductTourProvider>
              <RootNavigator fontsReady={fontsReady} />
              <ProductTourOverlay />
              <SafeAreaToaster />
            </ProductTourProvider>
          </AuthProvider>
        </BottomSheetModalProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
