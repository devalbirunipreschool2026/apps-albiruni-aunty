import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Lock, LogIn, Mail } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import { useAuth } from "@/features/auth/auth-context";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/auth-schemas";
import { BiometricLoginPrompt } from "@/features/auth/components/biometric-login-prompt";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

const brandMarkSource = require("../../../assets/images/albiruni/icon-96.png");
const mascotSource = require("../../../assets/images/albiruni/images/assets/albiruni/ba-albiruni.png");

export function LoginScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const {
    signIn,
    signInWithBiometrics,
    biometricLoginReady,
    biometricCapability,
  } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [biometricLoading, setBiometricLoading] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const handleLoginOutcome = async (
    outcome: Awaited<ReturnType<typeof signIn>>,
    fallbackEmail: string
  ) => {
    if (outcome.mustResetPassword) {
      const targetEmail = outcome.email ?? fallbackEmail;
      Alert.alert(
        "Atur Ulang Kata Sandi",
        outcome.message ??
          "Akun Anda wajib mengatur kata sandi baru sebelum masuk.",
        [
          {
            text: "Lanjutkan",
            onPress: () =>
              router.push({
                pathname: "/(auth)/forgot-password",
                params: { email: targetEmail },
              }),
          },
        ]
      );
      return;
    }

    if (!outcome.ok) {
      const message = outcome.message ?? "Login gagal.";
      setServerError(message);
      if (outcome.fieldErrors?.email?.[0]) {
        setError("email", { message: outcome.fieldErrors.email[0] });
      }
      if (outcome.fieldErrors?.password?.[0]) {
        setError("password", { message: outcome.fieldErrors.password[0] });
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(message);
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.success("Selamat datang kembali di Al-Biruni Aunty.");
    router.replace("/(tabs)");
  };

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const outcome = await signIn(values.email, values.password);
    await handleLoginOutcome(outcome, values.email.trim());
  };

  const onBiometricSubmit = async () => {
    setServerError(null);
    setBiometricLoading(true);
    const outcome = await signInWithBiometrics();
    setBiometricLoading(false);
    await handleLoginOutcome(outcome, "");
  };

  const skyHeader = (
    <SkyHeader
      leftSlot={
        <View style={[styles.brandRow, { gap: theme.spacing.xs }]}>
          <Image
            source={brandMarkSource}
            contentFit="contain"
            transition={theme.motion.normal}
            style={{
              width: theme.iconSize.brandMark,
              height: theme.iconSize.brandMark,
            }}
            accessibilityLabel="Emblem Al-Biruni"
          />
          <Text
            style={[theme.typography.sectionTitle, { color: theme.skyText }]}
          >
            Al-Biruni
          </Text>
        </View>
      }
      rightSlot={<StatusPill label="My Aunty" tone="amber" />}
    >
      <View style={styles.heroCenter}>
        <Image
          source={mascotSource}
          contentFit="contain"
          transition={theme.motion.normal}
          style={{
            width: layout.authMascotWidth,
            height: layout.authMascotHeight,
          }}
          accessibilityLabel="Karakter siswa Al-Biruni"
        />
      </View>
    </SkyHeader>
  );

  return (
    <ScreenShell header={skyHeader}>
      <View style={{ gap: theme.spacing.xxs }}>
        <Text style={[theme.typography.heroTitle, { color: theme.text }]}>
          Selamat Datang, Aunty
        </Text>
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Masuk untuk mencatat absensi dan laporan harian kelas.
        </Text>
      </View>

      {serverError ? (
        <View
          style={{
            backgroundColor: theme.redBg,
            borderRadius: theme.radii.md,
            padding: theme.spacing.md,
          }}
        >
          <Text style={[theme.typography.bodyStrong, { color: theme.redText }]}>
            {serverError}
          </Text>
        </View>
      ) : null}

      <View style={{ gap: theme.spacing.md }}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Email Sekolah"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon={
                <Mail size={theme.iconSize.sm} color={theme.textMuted} />
              }
              placeholder="nama@albiruni.sch.id"
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Kata Sandi"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry
              allowPasswordToggle
              leftIcon={
                <Lock size={theme.iconSize.sm} color={theme.textMuted} />
              }
              placeholder="Masukkan kata sandi"
              error={errors.password?.message}
            />
          )}
        />

        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Lupa kata sandi"
          hitSlop={theme.touchTarget.hitSlop}
          onPress={() => router.push("/(auth)/forgot-password")}
          style={[styles.forgotRow, { minHeight: theme.touchTarget.min }]}
        >
          <Text style={[theme.typography.bodyStrong, { color: theme.primary }]}>
            Lupa atau belum atur kata sandi?
          </Text>
        </Pressable>

        <AppButton
          label="Masuk"
          pill
          elevated
          icon={<LogIn size={theme.iconSize.sm} color={theme.primaryText} />}
          onPress={() => void handleSubmit(onSubmit)()}
          loading={isSubmitting}
          disabled={biometricLoading}
        />

        <BiometricLoginPrompt
          ready={biometricLoginReady}
          loading={biometricLoading}
          capability={biometricCapability}
          onPress={() => void onBiometricSubmit()}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: "row", alignItems: "center" },
  heroCenter: { alignItems: "center" },
  forgotRow: { alignSelf: "flex-end", justifyContent: "center" },
});
