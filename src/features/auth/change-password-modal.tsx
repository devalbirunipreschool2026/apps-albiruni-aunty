import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Lock } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { toast } from "sonner-native";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/auth/auth-schemas";
import { apiRequest } from "@/shared/api/http-client";
import { AppButton } from "@/shared/ui/app-button";
import { AppInput } from "@/shared/ui/app-input";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { useAppTheme } from "@/shared/ui/theme";

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

export function ChangePasswordModal({
  visible,
  onClose,
}: ChangePasswordModalProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      password: "",
      confirmation: "",
    },
  });

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

  const handleDismiss = useCallback(() => {
    setServerError(null);
    reset();
    onClose();
  }, [onClose, reset]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    []
  );

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setServerError(null);

    const res = await apiRequest<{ message: string }>("/auth/password", {
      method: "PUT",
      body: {
        current_password: values.currentPassword,
        password: values.password,
        password_confirmation: values.confirmation,
      },
    });

    if (!res.ok) {
      setServerError(res.message);
      toast.error(res.message);
      return;
    }

    toast.success(res.data.message);
    sheetRef.current?.dismiss();
  };

  return (
    <BottomSheetModal
      ref={sheetRef}
      enableDynamicSizing
      maxDynamicContentSize={layout.height * 0.88}
      enablePanDownToClose
      topInset={insets.top}
      keyboardBehavior="extend"
      keyboardBlurBehavior="restore"
      android_keyboardInputMode="adjustResize"
      backdropComponent={renderBackdrop}
      onDismiss={handleDismiss}
      backgroundStyle={{
        backgroundColor: theme.card,
        borderTopLeftRadius: theme.radii.xl,
        borderTopRightRadius: theme.radii.xl,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.border,
      }}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingLeft: Math.max(layout.gutter, insets.left),
          paddingRight: Math.max(layout.gutter, insets.right),
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.spacing.xxl + insets.bottom,
          gap: theme.spacing.md,
        }}
      >
        <View style={{ gap: theme.spacing.xxs }}>
          <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
            Ubah Kata Sandi
          </Text>
          <Text style={[theme.typography.body, { color: theme.textMuted }]}>
            Gunakan minimal 8 karakter untuk menjaga keamanan akun Aunty.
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
            <Text
              style={[theme.typography.bodyStrong, { color: theme.redText }]}
            >
              {serverError}
            </Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Kata Sandi Saat Ini"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry
              allowPasswordToggle
              leftIcon={<Lock size={theme.iconSize.sm} color={theme.textMuted} />}
              error={errors.currentPassword?.message}
            />
          )}
        />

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
              leftIcon={
                <KeyRound size={theme.iconSize.sm} color={theme.textMuted} />
              }
              error={errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmation"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppInput
              label="Konfirmasi Kata Sandi Baru"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              secureTextEntry
              allowPasswordToggle
              leftIcon={<Lock size={theme.iconSize.sm} color={theme.textMuted} />}
              error={errors.confirmation?.message}
            />
          )}
        />

        <View
          style={[
            styles.actions,
            { gap: theme.spacing.sm, marginTop: theme.spacing.xs },
          ]}
        >
          <AppButton
            label="Batal"
            variant="outline"
            pill
            onPress={() => sheetRef.current?.dismiss()}
            style={styles.flexButton}
          />
          <AppButton
            label="Simpan"
            pill
            elevated
            onPress={() => void handleSubmit(onSubmit)()}
            loading={isSubmitting}
            style={styles.flexButton}
          />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
  },
  flexButton: {
    flex: 1,
  },
});
