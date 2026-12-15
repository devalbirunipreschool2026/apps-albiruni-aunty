import { Image } from "expo-image";
import { Fingerprint, LogOut } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { toast } from "sonner-native";
import { AppButton } from "@/shared/ui/app-button";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { ScreenShell } from "@/shared/ui/screen-shell";
import { SkyHeader } from "@/shared/ui/sky-header";
import { StatusPill } from "@/shared/ui/status-pill";
import { useAppTheme } from "@/shared/ui/theme";

interface BiometricLockScreenProps {
  userName: string;
  biometricLabel: string;
  onUnlock: () => Promise<{ ok: true } | { ok: false; message: string }>;
  onFallbackPasswordLogin: () => Promise<void>;
}

const brandMarkSource = require("../../../assets/images/albiruni/icon-96.png");
const mascotSource = require("../../../assets/images/albiruni/images/assets/albiruni/ba-albiruni.png");

export function BiometricLockScreen({
  userName,
  biometricLabel,
  onUnlock,
  onFallbackPasswordLogin,
}: BiometricLockScreenProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const [unlocking, setUnlocking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUnlockPress = async () => {
    setUnlocking(true);
    setErrorMessage(null);
    const res = await onUnlock();
    setUnlocking(false);
    if (!res.ok) {
      setErrorMessage(res.message);
      toast.error(res.message);
    }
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
          <Text style={[theme.typography.sectionTitle, { color: theme.skyText }]}>
            Al-Biruni
          </Text>
        </View>
      }
      rightSlot={<StatusPill label="Terkunci" tone="amber" />}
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
          Buka Akses, {userName}
        </Text>
        <Text style={[theme.typography.body, { color: theme.textMuted }]}>
          Verifikasi {biometricLabel} untuk melanjutkan sesi kelas Anda dengan
          aman.
        </Text>
      </View>

      {errorMessage ? (
        <View
          style={{
            backgroundColor: theme.redBg,
            borderRadius: theme.radii.md,
            padding: theme.spacing.md,
          }}
        >
          <Text style={[theme.typography.bodyStrong, { color: theme.redText }]}>
            {errorMessage}
          </Text>
        </View>
      ) : null}

      <View style={{ gap: theme.spacing.sm }}>
        <AppButton
          label={`Buka dengan ${biometricLabel}`}
          pill
          elevated
          loading={unlocking}
          icon={<Fingerprint size={theme.iconSize.sm} color={theme.primaryText} />}
          onPress={() => void handleUnlockPress()}
        />

        <AppButton
          label="Masuk dengan Kata Sandi"
          variant="outline"
          pill
          icon={<LogOut size={theme.iconSize.sm} color={theme.text} />}
          onPress={() => void onFallbackPasswordLogin()}
        />
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroCenter: {
    alignItems: "center",
  },
});
