import {
  getDevicePushTokenAsync,
  getPermissionsAsync,
} from "expo-notifications";
import { apiRequest } from "@/shared/api/http-client";
import {
  deleteCurrentDevicePushToken,
  getNotificationStatusSnapshot,
  isNotificationPreferenceEnabled,
  setNotificationPreferenceEnabled,
} from "@/shared/lib/notification-preferences";

const mockStoreMap = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockStoreMap.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStoreMap.set(key, value);
  }),
}));

jest.mock("expo-device", () => ({
  isDevice: true,
}));

jest.mock("expo-notifications", () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getDevicePushTokenAsync: jest.fn(),
}));

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedGetPerms = getPermissionsAsync as jest.Mock;
const mockedGetToken = getDevicePushTokenAsync as jest.Mock;
const mockedApiRequest = apiRequest as jest.Mock;

describe("notification-preferences", () => {
  beforeEach(() => {
    mockStoreMap.clear();
    jest.clearAllMocks();
  });

  it("defaults preference to enabled and combines with OS permission status", async () => {
    mockedGetPerms.mockResolvedValue({ status: "granted", canAskAgain: true });

    expect(await isNotificationPreferenceEnabled()).toBe(true);
    const snapshot = await getNotificationStatusSnapshot();
    expect(snapshot).toEqual({
      enabled: true,
      permissionGranted: true,
      canAskAgain: true,
    });
  });

  it("disables effective status when Aunty turns notification switch off", async () => {
    mockedGetPerms.mockResolvedValue({ status: "granted", canAskAgain: true });
    await setNotificationPreferenceEnabled(false);

    expect(await isNotificationPreferenceEnabled()).toBe(false);
    const snapshot = await getNotificationStatusSnapshot();
    expect(snapshot.enabled).toBe(false);
    expect(snapshot.permissionGranted).toBe(true);
  });

  it("deletes current device token via DELETE /device-tokens when muted", async () => {
    mockedGetToken.mockResolvedValue({ data: "fcm-token-xyz" });
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: {} });

    await deleteCurrentDevicePushToken();

    expect(mockedApiRequest).toHaveBeenCalledWith("/device-tokens", {
      method: "DELETE",
      timeoutMs: 5000,
      body: { fcm_token: "fcm-token-xyz" },
    });
  });
});
