import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Mail, RefreshCw, ShieldCheck } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { OtpInputRef } from "react-native-otp-entry";
import { toast } from "sonner-native";
import {
  formatAuthError,
  requestResetOtp,
  verifyResetOtp,
} from "@/features/auth/auth-api";
import { verifyResetOtpSchema } from "@/features/auth/auth-schemas";
import { AuthSkyHeader } from "@/features/auth/components/auth-sky-header";
import { OtpCodeSection } from "@/features/auth/components/otp-code-section";
import {
  formatCountdown,
  useOtpCountdown,
} from "@/features/auth/use-otp-countdown";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

export function VerifyResetOtpScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const params = useLocalSearchParams<{
    email?: string;
    expiresInMinutes?: string;
    maxAttempts?: string;
  }>();

  const otpRef = useRef<OtpInputRef>(null);
  const [email, setEmail] = useState(params.email ?? "");
  const [otp, setOtp] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const expiresIn = Number.parseInt(params.expiresInMinutes ?? "10", 10) || 10;
  const maxAttempts = Number.parseInt(params.maxAttempts ?? "5", 10) || 5;
  const { secondsLeft, isCoolingDown, restart } = useOtpCountdown(
    params.email ? 60 : 0
  );

  const handleVerify = useCallback(
    async (codeOverride?: string) => {
      const code = (codeOverride ?? otp).trim();
      const parsed = verifyResetOtpSchema.safeParse({ email, otp: code });
      if (!parsed.success) {
        const issue =
          parsed.error.issues[0]?.message ?? "Periksa email dan kode OTP.";
        setServerError(issue);
        toast.error(issue);
        return;
      }

      setServerError(null);
      setVerifying(true);
      const res = await verifyResetOtp(parsed.data.email, parsed.data.otp);
      setVerifying(false);

      if (!res.ok) {
        const msg = formatAuthError(res);
        setServerError(msg);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        toast.error(msg);
        otpRef.current?.clear();
        setOtp("");
        otpRef.current?.focus();
        return;
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast.success("OTP terverifikasi. Silakan buat kata sandi baru.");
      router.replace({
        pathname: "/(auth)/reset-password",
        params: {
          email: parsed.data.email,
          token: res.data.reset_token,
          expiresInMinutes: String(res.data.expires_in_minutes),
        },
      });
    },
    [email, otp, router]
  );

  const handleResend = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setServerError("Masukkan email sekolah terlebih dahulu.");
      return;
    }

    setServerError(null);
    setResending(true);
    const res = await requestResetOtp(trimmedEmail);
    setResending(false);

    if (!res.ok) {
      const msg = formatAuthError(res);
      setServerError(msg);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(msg);
      return;
    }

    otpRef.current?.clear();
    setOtp("");
    restart(60);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.success("Kode OTP baru telah dikirim ke email Anda.");
    otpRef.current?.focus();
  };

  return (
    <ScreenShell
      header={
        <AuthSkyHeader
          title="Verifikasi Kode OTP"
          subtitle={
            email
              ? `Masukkan 6 digit kode yang dikirim ke ${email}.`
              : "Masukkan email dan 6 digit kode OTP dari email sekolah."
          }
          onBack={() => router.back()}
          rightSlot={<StatusPill label={`${expiresIn} Menit`} tone="amber" />}
        />
      }
    >
      <SectionCard tone="sky">
        <View style={[styles.infoRow, { gap: theme.spacing.sm }]}>
          <ShieldCheck size={theme.iconSize.md} color={theme.primary} />
          <Text
            style={[
              theme.typography.caption,
              styles.flexOne,
              { color: theme.textMuted },
            ]}
          >
            Maksimal {maxAttempts} kali percobaan salah sebelum kode terkunci
            otomatis.
          </Text>
        </View>
      </SectionCard>

      {!params.email ? (
        <AppInput
          label="Email Sekolah"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          leftIcon={<Mail size={theme.iconSize.sm} color={theme.textMuted} />}
          placeholder="nama@albiruni.sch.id"
        />
      ) : null}

      <OtpCodeSection
        otpRef={otpRef}
        disabled={verifying || resending}
        hasError={Boolean(serverError)}
        onChangeCode={(code) => {
          setOtp(code);
          if (serverError) {
            setServerError(null);
          }
        }}
        onFilledCode={(code) => void handleVerify(code)}
      />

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

      <View style={{ gap: theme.spacing.sm }}>
        <AppButton
          label="Verifikasi Kode OTP"
          pill
          elevated
          loading={verifying}
          disabled={resending}
          onPress={() => void handleVerify()}
        />

        {isCoolingDown ? (
          <View
            style={[
              styles.countdownRow,
              {
                minHeight: theme.touchTarget.min,
                borderRadius: theme.radii.pill,
                backgroundColor: theme.muted,
                paddingHorizontal: theme.spacing.lg,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.label,
                theme.typography.tabular,
                { color: theme.textMuted },
              ]}
            >
              Kirim ulang OTP dalam {formatCountdown(secondsLeft)}
            </Text>
          </View>
        ) : (
          <AppButton
            label="Kirim Ulang Kode OTP"
            variant="outline"
            pill
            loading={resending}
            disabled={verifying}
            icon={<RefreshCw size={theme.iconSize.sm} color={theme.text} />}
            onPress={() => void handleResend()}
          />
        )}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  infoRow: { flexDirection: "row", alignItems: "center" },
  countdownRow: { alignItems: "center", justifyContent: "center" },
  flexOne: { flex: 1 },
});
