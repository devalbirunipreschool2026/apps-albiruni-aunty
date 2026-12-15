import { useCallback, useEffect, useState } from "react";
import { Alert, AppState, Linking } from "react-native";
import { toast } from "sonner-native";
import {
  deleteCurrentDevicePushToken,
  getNotificationStatusSnapshot,
  requestOsNotificationPermission,
  setNotificationPreferenceEnabled,
} from "@/shared/lib/notification-preferences";
import {
  ensureAndroidNotificationChannel,
  registerDevicePushToken,
} from "@/shared/lib/push-notifications";

export function useNotificationSettings() {
  const [enabled, setEnabled] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [canAskAgain, setCanAskAgain] = useState(true);
  const [toggling, setToggling] = useState(false);

  const syncStatus = useCallback(async () => {
    const snapshot = await getNotificationStatusSnapshot();
    setEnabled(snapshot.enabled);
    setPermissionGranted(snapshot.permissionGranted);
    setCanAskAgain(snapshot.canAskAgain);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void syncStatus();
    }, 0);

    const sub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        void syncStatus();
      }
    });

    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [syncStatus]);

  const toggleNotifications = useCallback(async (nextValue: boolean) => {
    setToggling(true);
    try {
      if (nextValue) {
        await ensureAndroidNotificationChannel();
        const perm = await requestOsNotificationPermission();
        if (!perm.granted) {
          setPermissionGranted(false);
          setCanAskAgain(perm.canAskAgain);
          setEnabled(false);
          Alert.alert(
            "Izin Notifikasi Nonaktif",
            "Aktifkan izin notifikasi Al-Biruni di Pengaturan perangkat agar pengingat laporan dan info kelas masuk.",
            [
              { text: "Tutup", style: "cancel" },
              {
                text: "Buka Pengaturan",
                onPress: () => void Linking.openSettings(),
              },
            ]
          );
          return;
        }

        await setNotificationPreferenceEnabled(true);
        await registerDevicePushToken();
        setPermissionGranted(true);
        setEnabled(true);
        toast.success("Notifikasi kelas diaktifkan.");
        return;
      }

      await setNotificationPreferenceEnabled(false);
      await deleteCurrentDevicePushToken();
      setEnabled(false);
      toast.success("Notifikasi perangkat dinonaktifkan.");
    } finally {
      setToggling(false);
    }
  }, []);

  return {
    notificationEnabled: enabled,
    permissionGranted,
    canAskAgain,
    togglingNotification: toggling,
    toggleNotifications,
  };
}
