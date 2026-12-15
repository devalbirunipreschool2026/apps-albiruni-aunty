import { zodResolver } from "@hookform/resolvers/zod";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { KeyRound, Lock, Mail, ShieldCheck } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import { formatAuthError, submitResetPassword } from "@/features/auth/auth-api";
import { useAuth } from "@/features/auth/auth-context";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/features/auth/auth-schemas";
import { AuthSkyHeader } from "@/features/auth/components/auth-sky-header";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SectionCard } from "@/shared/ui/section-card";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

export function ResetPasswordScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { clearLocalSecurityState } = useAuth();
  const params = useLocalSearchParams<{
    email?: string;
    token?: string;
    expiresInMinutes?: string;
  }>();
  const [serverError, setServerError] = useState<string | null>(null);
  const hasVerifiedToken = Boolean(params.token?.trim());

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: params.email ?? "",
      token: params.token ?? "",
      password: "",
      passwordConfirmation: "",
    },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    const res = await submitResetPassword({
      email: values.email.trim(),
      token: values.token.trim(),
      password: values.password,
      password_confirmation: values.passwordConfirmation,
    });

    if (!res.ok) {
      const msg = formatAuthError(res);
      setServerError(msg);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast.error(msg);
      return;
    }

    await clearLocalSecurityState();
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.success(res.data.message || "Kata sandi berhasil diperbarui.");
    router.replace("/(auth)/login");
  };

  return (
    <ScreenShell
      header={
        <AuthSkyHeader
          title="Buat Kata Sandi Baru"
          subtitle="Tetapkan kata sandi baru minimal 8 karakter untuk akun Aunty."
          onBack={() => router.back()}
          rightSlot={
            hasVerifiedToken ? (
              <StatusPill label="OTP Terverifikasi" tone="emerald" />
            ) : undefined
          }
        />
      }
    >
      {hasVerifiedToken ? (
        <SectionCard tone="mint">
          <View style={[styles.verifiedRow, { gap: theme.spacing.sm }]}>
            <ShieldCheck size={theme.iconSize.md} color={theme.emeraldText} />
            <View style={styles.flexOne}>
              <Text style={[theme.typography.bodyStrong, { color: theme.text }]}>
                {params.email}
              </Text>
              <Text
                style={[theme.typography.caption, { color: theme.textMuted }]}
              >
                Sesi atur ulang aktif selama {params.expiresInMinutes ?? "60"}{" "}
                menit.
              </Text>
            </View>
          </View>
        </SectionCard>
      ) : null}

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
        {!hasVerifiedToken ? (
          <>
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
                  leftIcon={
                    <Mail size={theme.iconSize.sm} color={theme.textMuted} />
                  }
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="token"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  label="Token Verifikasi OTP"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  autoCapitalize="none"
                  leftIcon={
                    <KeyRound size={theme.iconSize.sm} color={theme.textMuted} />
                  }
                  error={errors.token?.message}
                />
              )}
            />
          </>
        ) : null}

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Kata Sandi Baru"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry
              allowPasswordToggle
              leftIcon={<Lock size={theme.iconSize.sm} color={theme.textMuted} />}
              error={errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="passwordConfirmation"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Konfirmasi Kata Sandi Baru"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry
              allowPasswordToggle
              leftIcon={<Lock size={theme.iconSize.sm} color={theme.textMuted} />}
              error={errors.passwordConfirmation?.message}
            />
          )}
        />

        <View style={{ marginTop: theme.spacing.xs }}>
          <AppButton
            label="Simpan Kata Sandi"
            pill
            elevated
            icon={
              <KeyRound size={theme.iconSize.sm} color={theme.primaryText} />
            }
            onPress={() => void handleSubmit(onSubmit)()}
            loading={isSubmitting}
          />
        </View>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  flexOne: {
    flex: 1,
  },
});
