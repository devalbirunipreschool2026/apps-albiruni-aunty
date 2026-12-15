import * as Device from "expo-device";
import {
  getDevicePushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { apiRequest } from "@/shared/api/http-client";

const NOTIFICATION_ENABLED_KEY = "albiruni_push_enabled";

export interface NotificationStatusSnapshot {
  enabled: boolean;
  permissionGranted: boolean;
  canAskAgain: boolean;
}

export async function isNotificationPreferenceEnabled(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }
  try {
    const raw = await SecureStore.getItemAsync(NOTIFICATION_ENABLED_KEY);
    return raw !== "0";
  } catch {
    return true;
  }
}

export async function setNotificationPreferenceEnabled(
  enabled: boolean
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }
  try {
    await SecureStore.setItemAsync(
      NOTIFICATION_ENABLED_KEY,
      enabled ? "1" : "0"
    );
  } catch {
    return;
  }
}

export async function getNotificationStatusSnapshot(): Promise<NotificationStatusSnapshot> {
  if (Platform.OS === "web") {
    return {
      enabled: false,
      permissionGranted: false,
      canAskAgain: false,
    };
  }
  try {
    const [prefEnabled, perm] = await Promise.all([
      isNotificationPreferenceEnabled(),
      getPermissionsAsync(),
    ]);
    const permissionGranted = perm.status === "granted";
    return {
      enabled: prefEnabled && permissionGranted,
      permissionGranted,
      canAskAgain: perm.canAskAgain,
    };
  } catch {
    return {
      enabled: false,
      permissionGranted: false,
      canAskAgain: false,
    };
  }
}

export async function requestOsNotificationPermission(): Promise<{
  granted: boolean;
  canAskAgain: boolean;
}> {
  if (Platform.OS === "web") {
    return { granted: false, canAskAgain: false };
  }
  try {
    const existing = await getPermissionsAsync();
    if (existing.status === "granted") {
      return { granted: true, canAskAgain: existing.canAskAgain };
    }
    const requested = await requestPermissionsAsync();
    return {
      granted: requested.status === "granted",
      canAskAgain: requested.canAskAgain,
    };
  } catch {
    return { granted: false, canAskAgain: false };
  }
}

export async function deleteCurrentDevicePushToken(): Promise<void> {
  if (Platform.OS === "web" || !Device.isDevice) {
    return;
  }
  try {
    const tokenRes = await getDevicePushTokenAsync();
    const fcmToken =
      typeof tokenRes.data === "string" ? tokenRes.data : "";
    if (!fcmToken) {
      return;
    }
    await apiRequest("/device-tokens", {
      method: "DELETE",
      timeoutMs: 5000,
      body: { fcm_token: fcmToken },
    });
  } catch {
    return;
  }
}
