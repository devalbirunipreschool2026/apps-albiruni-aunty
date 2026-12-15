import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { Camera, ImageIcon, Trash2 } from "lucide-react-native";
import { useCallback, useEffect, useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppButton } from "@/shared/ui/app-button";
import { useResponsiveLayout } from "@/shared/ui/responsive";
import { useAppTheme } from "@/shared/ui/theme";

interface PhotoSourceSheetProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  hasCurrentPhoto?: boolean;
  loading?: boolean;
  onClose: () => void;
  onPickCamera: () => void;
  onPickGallery: () => void;
  onRemovePhoto?: () => void;
}

export function PhotoSourceSheet({
  visible,
  title = "Foto Profil Aunty",
  subtitle = "Pilih sumber foto atau kelola foto profil saat ini.",
  hasCurrentPhoto = false,
  loading = false,
  onClose,
  onPickCamera,
  onPickGallery,
  onRemovePhoto,
}: PhotoSourceSheetProps) {
  const theme = useAppTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    if (visible) {
      sheetRef.current?.present();
    } else {
      sheetRef.current?.dismiss();
    }
  }, [visible]);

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

  const runAfterClose = (action: () => void) => {
    onClose();
    setTimeout(action, theme.motion.fast);
  };

  return (
    <BottomSheetModal
      ref={sheetRef}
      enableDynamicSizing
      stackBehavior="push"
      onDismiss={onClose}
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
          gap: theme.spacing.md,
        }}
      >
        <View style={{ gap: theme.spacing.xxs }}>
          <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
            {title}
          </Text>
          <Text style={[theme.typography.body, { color: theme.textMuted }]}>
            {subtitle}
          </Text>
        </View>

        <View style={[styles.actionsList, { gap: theme.spacing.sm }]}>
          <AppButton
            label="Ambil dari Kamera"
            variant="primary"
            disabled={loading}
            onPress={() => runAfterClose(onPickCamera)}
            icon={<Camera size={theme.iconSize.sm} color={theme.primaryText} />}
          />
          <AppButton
            label="Pilih dari Galeri"
            variant="outline"
            disabled={loading}
            onPress={() => runAfterClose(onPickGallery)}
            icon={<ImageIcon size={theme.iconSize.sm} color={theme.primary} />}
          />
          {hasCurrentPhoto && onRemovePhoto ? (
            <AppButton
              label="Hapus Foto"
              variant="danger"
              disabled={loading}
              onPress={() => runAfterClose(onRemovePhoto)}
              icon={<Trash2 size={theme.iconSize.sm} color={theme.redText} />}
            />
          ) : null}
          <AppButton
            label="Batal"
            variant="outline"
            disabled={loading}
            onPress={onClose}
          />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  actionsList: {
    width: "100%",
  },
});
