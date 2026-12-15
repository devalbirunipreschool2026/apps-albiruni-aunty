import { Eye, EyeOff } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { useAppTheme } from "@/shared/ui/theme";

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  allowPasswordToggle?: boolean;
}

export function AppInput({
  label,
  error,
  helperText,
  leftIcon,
  allowPasswordToggle = false,
  secureTextEntry,
  style,
  ...rest
}: AppInputProps) {
  const theme = useAppTheme();
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);

  const canTogglePassword = Boolean(secureTextEntry) || allowPasswordToggle;
  const effectiveSecure = Boolean(secureTextEntry) && !revealed;

  const borderColor = error
    ? theme.redText
    : focused
      ? theme.primary
      : theme.border;

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text style={[theme.typography.label, { color: theme.text }]}>
        {label}
      </Text>
      <View
        style={[
          styles.fieldWrap,
          {
            minHeight: theme.touchTarget.input,
            borderRadius: theme.radii.md,
            borderWidth: focused
              ? theme.borderWidths.focus
              : theme.borderWidths.hairline,
            borderColor,
            backgroundColor: theme.surface,
            paddingLeft: leftIcon ? theme.spacing.md : theme.spacing.lg,
            paddingRight: canTogglePassword
              ? theme.spacing.xs
              : theme.spacing.lg,
            gap: theme.spacing.sm,
          },
        ]}
      >
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          placeholderTextColor={theme.textMuted}
          secureTextEntry={effectiveSecure}
          accessibilityLabel={label}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: theme.text,
              paddingVertical: theme.spacing.sm,
            },
            style,
          ]}
          {...rest}
        />
        {canTogglePassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              revealed ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            hitSlop={theme.touchTarget.hitSlop}
            onPress={() => setRevealed((prev) => !prev)}
            style={[
              styles.eyeButton,
              {
                minWidth: theme.touchTarget.min,
                minHeight: theme.touchTarget.min,
              },
            ]}
          >
            {revealed ? (
              <EyeOff size={theme.iconSize.sm} color={theme.textMuted} />
            ) : (
              <Eye size={theme.iconSize.sm} color={theme.textMuted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[theme.typography.caption, { color: theme.redText }]}>
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  leftIcon: {
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
  },
  eyeButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
