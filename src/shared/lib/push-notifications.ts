import Constants from "expo-constants";
import * as Device from "expo-device";
import {
  addNotificationReceivedListener,
  AndroidImportance,
  DEFAULT_ACTION_IDENTIFIER,
  getDevicePushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  useLastNotificationResponse,
} from "expo-notifications";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { apiRequest } from "@/shared/api/http-client";
import { isNotificationPreferenceEnabled } from "@/shared/lib/notification-preferences";

setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NOTIFICATION_CHANNEL_ID = "albiruni_salam_v1";

let startupPermissionRequested = false;

export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  await setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
    name: "Al-Biruni Notifikasi",
    importance: AndroidImportance.HIGH,
    sound: "albiruni_notif.wav",
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#1E3A8A",
  });
}

export async function requestNotificationPermissionOnStartup(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }
  try {
    await ensureAndroidNotificationChannel();
    const existing = await getPermissionsAsync();
    if (existing.status === "granted") {
      return true;
    }
    if (startupPermissionRequested || existing.status !== "undetermined") {
      return false;
    }
    startupPermissionRequested = true;
    const requested = await requestPermissionsAsync();
    return requested.status === "granted";
  } catch {
    return false;
  }
}

export async function registerDevicePushToken(): Promise<string | null> {
  if (Platform.OS === "web" || !Device.isDevice) {
    return null;
  }

  try {
    const prefEnabled = await isNotificationPreferenceEnabled();
    if (!prefEnabled) {
      return null;
    }

    await ensureAndroidNotificationChannel();

    const existing = await getPermissionsAsync();
    let status = existing.status;
    if (status !== "granted") {
      const requested = await requestPermissionsAsync();
      status = requested.status;
    }

    if (status !== "granted") {
      return null;
    }

    const tokenResponse = await getDevicePushTokenAsync();
    const fcmToken =
      typeof tokenResponse.data === "string" ? tokenResponse.data : "";
    if (!fcmToken) {
      return null;
    }

    await apiRequest<{ id: number }>("/device-tokens", {
      method: "POST",
      timeoutMs: 8000,
      body: {
        fcm_token: fcmToken,
        device_type: Platform.OS,
        device_name:
          Device.modelName ??
          Constants.deviceName ??
          `${Platform.OS}-device`,
      },
    });

    return fcmToken;
  } catch {
    return null;
  }
}

export async function unregisterDevicePushToken(
  fcmToken: string | null
): Promise<void> {
  if (!fcmToken) {
    return;
  }
  await apiRequest("/device-tokens", {
    method: "DELETE",
    timeoutMs: 5000,
    body: { fcm_token: fcmToken },
  });
}

export function useNotificationDeepLink(
  onNavigate: (url: string, data: Record<string, unknown>) => void,
  onForegroundReceived?: () => void
): void {
  const lastResponse = useLastNotificationResponse();
  const onNavigateRef = useRef(onNavigate);
  const onReceivedRef = useRef(onForegroundReceived);
  const lastHandledIdRef = useRef<string | null>(null);

  useEffect(() => {
    onNavigateRef.current = onNavigate;
    onReceivedRef.current = onForegroundReceived;
  }, [onForegroundReceived, onNavigate]);

  useEffect(() => {
    const sub = addNotificationReceivedListener(() => {
      onReceivedRef.current?.();
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (
      !lastResponse ||
      lastResponse.actionIdentifier !== DEFAULT_ACTION_IDENTIFIER
    ) {
      return;
    }

    const identifier = lastResponse.notification.request.identifier;
    if (lastHandledIdRef.current === identifier) {
      return;
    }

    const rawData = lastResponse.notification.request.content.data;
    if (!rawData || typeof rawData !== "object") {
      return;
    }

    lastHandledIdRef.current = identifier;
    const record = rawData as Record<string, unknown>;
    const targetUrl =
      typeof record.target_url === "string"
        ? record.target_url
        : typeof record.url === "string"
          ? record.url
          : "";
    onNavigateRef.current(targetUrl, record);
  }, [lastResponse]);
}
