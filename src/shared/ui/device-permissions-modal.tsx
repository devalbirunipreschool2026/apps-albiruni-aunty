import { ShieldCheck } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  getAllDevicePermissionsSnapshot,
  requestAllPendingPermissions,
  requestSinglePermission,
  type DevicePermissionKind,
  type DevicePermissionsSnapshot,
} from "@/shared/lib/device-permissions";
import { AppButton } from "@/shared/ui/app-button";
import {
  DEVICE_PERMISSION_ITEMS,
  DevicePermissionRow,
} from "@/shared/ui/device-permission-row";
import { useAppTheme } from "@/shared/ui/theme";

interface DevicePermissionsModalProps {
  visible: boolean;
  onClose: () => void;
}

export function DevicePermissionsModal({
  visible,
  onClose,
}: DevicePermissionsModalProps) {
  const theme = useAppTheme();
  const [snapshot, setSnapshot] = useState<DevicePermissionsSnapshot | null>(
    null
  );
  const [requesting, setRequesting] = useState(false);

  const refresh = useCallback(async () => {
    const next = await getAllDevicePermissionsSnapshot();
    setSnapshot(next);
  }, []);

  useEffect(() => {
    if (!visible) {
      return undefined;
    }
    let cancelled = false;
    void getAllDevicePermissionsSnapshot().then((next) => {
      if (!cancelled) {
        setSnapshot(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [visible]);

  const handleRequestAll = async () => {
    setRequesting(true);
    const updated = await requestAllPendingPermissions();
    setSnapshot(updated);
    setRequesting(false);
    if (Object.values(updated).every((entry) => entry.granted)) {
      onClose();
    }
  };

  const handleRequestOne = async (kind: DevicePermissionKind) => {
    setRequesting(true);
    await requestSinglePermission(kind, true);
    await refresh();
    setRequesting(false);
  };

  const allGranted = snapshot
    ? Object.values(snapshot).every((item) => item.granted)
    : false;

  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderRadius: theme.radii.xl,
              padding: theme.spacing.xl,
              gap: theme.spacing.md,
              borderColor: theme.cardSkyBorder,
              borderWidth: theme.borderWidths.hairline,
            },
          ]}
        >
          <View style={[styles.titleRow, { gap: theme.spacing.sm }]}>
            <View
              style={[
                styles.heroBadge,
                {
                  width: theme.touchTarget.min,
                  height: theme.touchTarget.min,
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.cardSky,
                },
              ]}
            >
              <ShieldCheck size={theme.iconSize.lg} color={theme.primary} />
            </View>
            <View style={styles.flexOne}>
              <Text style={[theme.typography.screenTitle, { color: theme.text }]}>
                Izin Akses Perangkat
              </Text>
              <Text style={[theme.typography.caption, { color: theme.textMuted }]}>
                Aktifkan agar notifikasi, foto, dan GPS absensi berjalan optimal.
              </Text>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: theme.spacing.sm }}
            style={styles.listScroll}
          >
            {DEVICE_PERMISSION_ITEMS.map((item) => (
              <DevicePermissionRow
                key={item.kind}
                item={item}
                granted={Boolean(snapshot?.[item.kind]?.granted)}
                disabled={requesting}
                onPress={() => void handleRequestOne(item.kind)}
              />
            ))}
          </ScrollView>

          <View style={{ gap: theme.spacing.xs }}>
            {!allGranted ? (
              <AppButton
                label="Izinkan Semua Akses"
                variant="primary"
                pill
                loading={requesting}
                onPress={() => void handleRequestAll()}
              />
            ) : null}
            <AppButton
              label={allGranted ? "Selesai" : "Nanti Saja"}
              variant={allGranted ? "primary" : "outline"}
              pill
              disabled={requesting}
              onPress={onClose}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    width: "100%",
    maxHeight: "82%",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroBadge: {
    alignItems: "center",
    justifyContent: "center",
  },
  listScroll: {
    flexGrow: 0,
  },
  flexOne: {
    flex: 1,
  },
});
