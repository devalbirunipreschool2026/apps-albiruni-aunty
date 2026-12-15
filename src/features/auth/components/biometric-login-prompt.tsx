import { Fingerprint } from "lucide-react-native";
import type { BiometricCapability } from "@/shared/lib/biometrics";
import { AppButton } from "@/shared/ui/app-button";
import { useAppTheme } from "@/shared/ui/theme";

interface BiometricLoginPromptProps {
  ready: boolean;
  loading: boolean;
  capability: BiometricCapability;
  onPress: () => void;
}

export function BiometricLoginPrompt({
  ready,
  loading,
  capability,
  onPress,
}: BiometricLoginPromptProps) {
  const theme = useAppTheme();

  if (!ready || !capability.available) {
    return null;
  }

  return (
    <AppButton
      label={`Masuk dengan ${capability.label}`}
      variant="teal"
      pill
      elevated
      loading={loading}
      icon={<Fingerprint size={theme.iconSize.sm} color={theme.tealText} />}
      onPress={onPress}
    />
  );
}
