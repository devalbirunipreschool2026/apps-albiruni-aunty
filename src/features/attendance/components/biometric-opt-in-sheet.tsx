import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { Fingerprint, ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton } from "@/shared/ui/app-button";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { useAppTheme } from "@/shared/ui/theme";

interface BiometricOptInSheetProps {
  visible: boolean;
  label: string;
  enabling: boolean;
  onEnable: () => void;
  onDismiss: () => void;
}

export function BiometricOptInSheet({
  visible,
  label,
  enabling,
  onEnable,
  onDismiss,
}: BiometricOptInSheetProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        sheetRef.current?.present();
      }, 350);
      return () => clearTimeout(timer);
    }
    sheetRef.current?.dismiss();
    return undefined;
  }, [visible]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="none"
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      enableDynamicSizing
      enablePanDownToClose={!enabling}
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: theme.card,
        borderTopLeftRadius: theme.radii.xl,
        borderTopRightRadius: theme.radii.xl,
      }}
      handleIndicatorStyle={{ backgroundColor: theme.border }}
    >
      <BottomSheetScrollView
        contentContainerStyle={{
          paddingLeft: Math.max(layout.gutter, insets.left),
          paddingRight: Math.max(layout.gutter, insets.right),
          paddingTop: theme.spacing.sm,
          paddingBottom: theme.spacing.xxl + insets.bottom,
          gap: theme.spacing.lg,
        }}
      >
        <View style={[styles.headerRow, { gap: theme.spacing.md }]}>
          <View
            style={[
              styles.iconBox,
              {
                width: theme.touchTarget.tabBar,
                height: theme.touchTarget.tabBar,
                borderRadius: theme.radii.lg,
                backgroundColor: theme.emeraldBg,
              },
            ]}
          >
            <Fingerprint size={theme.iconSize.lg} color={theme.emeraldText} />
          </View>
          <View style={[styles.flexOne, { gap: theme.spacing.xxs }]}>
            <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
              Aktifkan {label}
            </Text>
            <Text style={[theme.typography.body, { color: theme.textMuted }]}>
              Masuk dan buka kunci aplikasi Al-Biruni Aunty lebih cepat dan aman.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.benefitRow,
            {
              borderRadius: theme.radii.md,
              backgroundColor: theme.cardSky,
              borderColor: theme.cardSkyBorder,
              borderWidth: theme.borderWidths.hairline,
              padding: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <ShieldCheck size={theme.iconSize.sm} color={theme.primary} />
          <Text
            style={[
              theme.typography.caption,
              styles.flexOne,
              { color: theme.textMuted },
            ]}
          >
            Dapat dinonaktifkan kapan saja melalui switch di menu Profil Aunty.
          </Text>
        </View>

        <View style={{ gap: theme.spacing.sm }}>
          <AppButton
            label={`Izinkan & Aktifkan ${label}`}
            variant="teal"
            pill
            elevated
            loading={enabling}
            onPress={onEnable}
          />
          <AppButton
            label="Nanti Saja"
            variant="outline"
            pill
            disabled={enabling}
            onPress={() => {
              sheetRef.current?.dismiss();
              onDismiss();
            }}
          />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: "row", alignItems: "center" },
  iconBox: { alignItems: "center", justifyContent: "center" },
  benefitRow: { flexDirection: "row", alignItems: "center" },
  flexOne: { flex: 1 },
});
