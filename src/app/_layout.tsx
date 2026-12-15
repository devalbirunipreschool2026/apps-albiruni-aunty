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
import type { ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Toaster } from "sonner-native";
import { AuthProvider } from "@/features/auth/auth-context";
import { queryClient } from "@/shared/api/query-client";
import { RootNavigator } from "@/shared/ui/root-navigator";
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
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <BottomSheetModalProvider>
            <AuthProvider>
              <ProductTourProvider>
                <StatusBar style="dark" />
                <RootNavigator fontsReady={fontsReady} />
                <ProductTourOverlay />
                <SafeAreaToaster />
              </ProductTourProvider>
            </AuthProvider>
          </BottomSheetModalProvider>
        </QueryClientProvider>
      </KeyboardProvider>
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
