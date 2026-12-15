import type { RefObject } from "react";
import { Platform, Text, View } from "react-native";
import { OtpInput, type OtpInputRef } from "react-native-otp-entry";
import { useAppTheme } from "@/shared/ui/theme";

interface OtpCodeSectionProps {
  otpRef: RefObject<OtpInputRef | null>;
  disabled: boolean;
  hasError: boolean;
  onChangeCode: (code: string) => void;
  onFilledCode: (code: string) => void;
}

export function OtpCodeSection({
  otpRef,
  disabled,
  hasError,
  onChangeCode,
  onFilledCode,
}: OtpCodeSectionProps) {
  const theme = useAppTheme();
  const autoCompleteOtp = Platform.select<"sms-otp" | "one-time-code">({
    android: "sms-otp",
    default: "one-time-code",
  });

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <Text style={[theme.typography.label, { color: theme.text }]}>
        Kode OTP 6 Digit
      </Text>
      <OtpInput
        ref={otpRef}
        numberOfDigits={6}
        type="numeric"
        autoFocus
        focusColor={theme.primary}
        blurOnFilled={false}
        disabled={disabled}
        textInputProps={{
          autoComplete: autoCompleteOtp,
          textContentType: "oneTimeCode",
          accessibilityLabel: "Masukkan 6 digit kode OTP",
        }}
        theme={{
          containerStyle: { gap: theme.spacing.sm },
          pinCodeContainerStyle: {
            flex: 1,
            height: theme.touchTarget.input,
            borderRadius: theme.radii.md,
            borderWidth: theme.borderWidths.hairline,
            borderColor: hasError ? theme.redText : theme.border,
            backgroundColor: hasError ? theme.redBg : theme.surface,
          },
          focusedPinCodeContainerStyle: {
            borderColor: hasError ? theme.redText : theme.primary,
            borderWidth: theme.borderWidths.focus,
          },
          filledPinCodeContainerStyle: {
            borderColor: hasError ? theme.redText : theme.primary,
            backgroundColor: hasError ? theme.redBg : theme.cardSky,
          },
          pinCodeTextStyle: {
            ...theme.typography.screenTitle,
            ...theme.typography.tabular,
            color: hasError ? theme.redText : theme.text,
          },
          focusStickStyle: {
            backgroundColor: theme.primary,
          },
        }}
        onTextChange={onChangeCode}
        onFilled={onFilledCode}
      />
    </View>
  );
}
