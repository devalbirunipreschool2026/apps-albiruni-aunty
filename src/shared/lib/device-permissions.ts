import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import {
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Alert, Linking, Platform } from "react-native";
import { ensureAndroidNotificationChannel } from "@/shared/lib/push-notifications";

export type DevicePermissionKind =
  | "notification"
  | "camera"
  | "gallery"
  | "location";

export interface PermissionEntry {
  granted: boolean;
  canAskAgain: boolean;
}

export type DevicePermissionsSnapshot = Record<
  DevicePermissionKind,
  PermissionEntry
>;

const ONBOARDING_KEY = "albiruni_permissions_onboarded_v1";
let webOnboarded = false;

export async function hasCompletedPermissionsOnboarding(): Promise<boolean> {
  if (Platform.OS === "web") {
    return webOnboarded;
  }
  try {
    const val = await SecureStore.getItemAsync(ONBOARDING_KEY);
    return val === "1";
  } catch {
    return false;
  }
}

export async function markPermissionsOnboardingDone(): Promise<void> {
  if (Platform.OS === "web") {
    webOnboarded = true;
    return;
  }
  try {
    await SecureStore.setItemAsync(ONBOARDING_KEY, "1");
  } catch {
    return;
  }
}

export async function getAllDevicePermissionsSnapshot(): Promise<DevicePermissionsSnapshot> {
  if (Platform.OS === "web") {
    return {
      notification: { granted: false, canAskAgain: false },
      camera: { granted: false, canAskAgain: false },
      gallery: { granted: false, canAskAgain: false },
      location: { granted: false, canAskAgain: false },
    };
  }

  try {
    const [notif, cam, lib, loc] = await Promise.all([
      getPermissionsAsync(),
      ImagePicker.getCameraPermissionsAsync(),
      ImagePicker.getMediaLibraryPermissionsAsync(),
      Location.getForegroundPermissionsAsync(),
    ]);

    return {
      notification: {
        granted: notif.status === "granted",
        canAskAgain: notif.canAskAgain,
      },
      camera: {
        granted: cam.granted,
        canAskAgain: cam.canAskAgain,
      },
      gallery: {
        granted: lib.granted,
        canAskAgain: lib.canAskAgain,
      },
      location: {
        granted: loc.granted,
        canAskAgain: loc.canAskAgain,
      },
    };
  } catch {
    return {
      notification: { granted: false, canAskAgain: true },
      camera: { granted: false, canAskAgain: true },
      gallery: { granted: false, canAskAgain: true },
      location: { granted: false, canAskAgain: true },
    };
  }
}

export async function requestSinglePermission(
  kind: DevicePermissionKind,
  openSettingsIfBlocked = true
): Promise<PermissionEntry> {
  if (Platform.OS === "web") {
    return { granted: false, canAskAgain: false };
  }

  let result: PermissionEntry = { granted: false, canAskAgain: false };
  if (kind === "notification") {
    await ensureAndroidNotificationChannel();
    const res = await requestPermissionsAsync();
    result = {
      granted: res.status === "granted",
      canAskAgain: res.canAskAgain,
    };
  } else if (kind === "camera") {
    const res = await ImagePicker.requestCameraPermissionsAsync();
    result = { granted: res.granted, canAskAgain: res.canAskAgain };
  } else if (kind === "gallery") {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    result = { granted: res.granted, canAskAgain: res.canAskAgain };
  } else {
    const res = await Location.requestForegroundPermissionsAsync();
    result = { granted: res.granted, canAskAgain: res.canAskAgain };
  }

  if (!result.granted && !result.canAskAgain && openSettingsIfBlocked) {
    Alert.alert(
      "Izin Ditolak Permanen",
      "Buka Pengaturan aplikasi untuk mengaktifkan izin yang diperlukan.",
      [
        { text: "Tutup", style: "cancel" },
        { text: "Buka Pengaturan", onPress: () => void Linking.openSettings() },
      ]
    );
  }

  return result;
}

export async function requestAllPendingPermissions(): Promise<DevicePermissionsSnapshot> {
  const before = await getAllDevicePermissionsSnapshot();
  const order: DevicePermissionKind[] = [
    "notification",
    "camera",
    "gallery",
    "location",
  ];

  for (const kind of order) {
    if (!before[kind].granted && before[kind].canAskAgain) {
      await requestSinglePermission(kind, false);
    }
  }

  return getAllDevicePermissionsSnapshot();
}

export async function getOptionalCurrentCoords(): Promise<{
  latitude: number;
  longitude: number;
} | null> {
  if (Platform.OS === "web") {
    return null;
  }
  try {
    const perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted) {
      return null;
    }
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
    };
  } catch {
    return null;
  }
}
