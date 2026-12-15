import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Mail, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import { formatAuthError, requestResetOtp } from "@/features/auth/auth-api";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/auth-schemas";
import { AuthSkyHeader } from "@/features/auth/components/auth-sky-header";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { useAppTheme } from "@/shared/ui/theme";

export function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const params = useLocalSearchParams<{ email?: string }>();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: params.email ?? "",
    },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    const res = await requestResetOtp(values.email);

    if (!res.ok) {
      const msg = formatAuthError(res);
      setServerError(msg);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(msg);
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.success(res.data.message);
    router.push({
      pathname: "/(auth)/verify-otp",
      params: {
        email: values.email.trim(),
        expiresInMinutes: String(res.data.expires_in_minutes ?? 10),
        maxAttempts: String(res.data.max_attempts ?? 5),
      },
    });
  };

  return (
    <ScreenShell
      header={
        <AuthSkyHeader
          title="Lupa Kata Sandi"
          subtitle="Kami akan mengirimkan kode OTP 6 digit ke email sekolah Aunty."
          onBack={() => router.back()}
        />
      }
    >
      <SectionCard tone="sky">
        <View style={[styles.infoRow, { gap: theme.spacing.sm }]}>
          <ShieldCheck size={theme.iconSize.md} color={theme.primary} />
          <Text
            style={[
              theme.typography.body,
              styles.flexOne,
              { color: theme.textMuted },
            ]}
          >
            Kode OTP berlaku selama 10 menit dan hanya dapat digunakan satu kali
            untuk keamanan akun kelas.
          </Text>
        </View>
      </SectionCard>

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

      <View style={{ gap: theme.spacing.lg }}>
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
              leftIcon={<Mail size={theme.iconSize.sm} color={theme.textMuted} />}
              placeholder="nama@albiruni.sch.id"
              error={errors.email?.message}
            />
          )}
        />

        <View style={{ gap: theme.spacing.sm }}>
          <AppButton
            label="Kirim Kode OTP"
            pill
            elevated
            icon={<Mail size={theme.iconSize.sm} color={theme.primaryText} />}
            onPress={() => void handleSubmit(onSubmit)()}
            loading={isSubmitting}
          />

          <AppButton
            label="Sudah Punya Kode OTP? Verifikasi di Sini"
            variant="outline"
            pill
            onPress={() =>
              router.push({
                pathname: "/(auth)/verify-otp",
                params: { email: getValues("email").trim() },
              })
            }
          />
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
