import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { apiRequest } from "@/shared/api/http-client";
import { loginWithBiometrics } from "@/shared/lib/biometric-login";
import {
  authenticateWithBiometrics,
  disableBiometricLock,
  enableBiometricLock,
  getBiometricCapability,
  hasStoredBiometricSecret,
  isBiometricLockEnabled,
} from "@/shared/lib/biometrics";

const mockStoreMap = new Map<string, string>();

jest.mock("expo-local-authentication", () => ({
  AuthenticationType: {
    FINGERPRINT: 1,
    FACIAL_RECOGNITION: 2,
    IRIS: 3,
  },
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
  supportedAuthenticationTypesAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockStoreMap.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStoreMap.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStoreMap.delete(key);
  }),
}));

jest.mock("expo-crypto", () => ({
  randomUUID: jest.fn(() => "uuid-device-001"),
}));

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: {
    deviceName: "Pixel Al-Biruni",
  },
}));

jest.mock("expo-device", () => ({
  modelName: "Pixel 8",
}));

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedHasHardware = LocalAuthentication.hasHardwareAsync as jest.Mock;
const mockedIsEnrolled = LocalAuthentication.isEnrolledAsync as jest.Mock;
const mockedSupportedTypes =
  LocalAuthentication.supportedAuthenticationTypesAsync as jest.Mock;
const mockedAuthenticate = LocalAuthentication.authenticateAsync as jest.Mock;
const mockedSetItem = SecureStore.setItemAsync as jest.Mock;
const mockedApiRequest = apiRequest as jest.Mock;

describe("biometrics", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStoreMap.clear();
  });

  it("detects combined biometric capability labels", async () => {
    mockedHasHardware.mockResolvedValue(true);
    mockedIsEnrolled.mockResolvedValue(true);
    mockedSupportedTypes.mockResolvedValue([
      LocalAuthentication.AuthenticationType.FINGERPRINT,
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
    ]);

    const capability = await getBiometricCapability();
    expect(capability).toEqual({
      available: true,
      hasHardware: true,
      isEnrolled: true,
      label: "Sidik Jari / Face ID",
    });
  });

  it("returns friendly message when biometric hardware is missing", async () => {
    mockedHasHardware.mockResolvedValue(false);

    const result = await authenticateWithBiometrics("Buka kunci");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toContain("tidak memiliki sensor");
    }
  });

  it("enables biometric lock and stores server secret with biometry prompt", async () => {
    mockedHasHardware.mockResolvedValue(true);
    mockedIsEnrolled.mockResolvedValue(true);
    mockedSupportedTypes.mockResolvedValue([
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    ]);
    mockedAuthenticate.mockResolvedValue({ success: true });
    mockedApiRequest.mockResolvedValue({
      ok: true,
      status: 200,
      data: { biometric_token: "bio-secret-xyz" },
    });

    const result = await enableBiometricLock();
    expect(result).toEqual({ ok: true });
    expect(await isBiometricLockEnabled()).toBe(true);
    expect(await hasStoredBiometricSecret()).toBe(true);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/auth/biometric/enroll",
      expect.objectContaining({
        method: "POST",
      })
    );
    expect(mockedSetItem).toHaveBeenCalledWith(
      "albiruni_biometric_secret",
      "bio-secret-xyz",
      expect.objectContaining({
        requireAuthentication: true,
      })
    );
  });

  it("logs in with biometrics, rotates secret, and clears when revoked", async () => {
    mockStoreMap.set("albiruni_biometric_enabled", "1");
    mockStoreMap.set("albiruni_biometric_secret_present", "1");
    mockStoreMap.set("albiruni_biometric_secret", "old-bio-secret");
    mockedHasHardware.mockResolvedValue(true);
    mockedIsEnrolled.mockResolvedValue(true);
    mockedSupportedTypes.mockResolvedValue([
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    ]);
    mockedApiRequest.mockResolvedValueOnce({
      ok: true,
      status: 200,
      data: {
        token: "sanctum-new-token",
        biometric_token: "rotated-bio-secret",
        user: { id: 1, name: "Aunty", email: "a@albiruni.sch.id", role: "guru" },
      },
    });

    const loginRes = await loginWithBiometrics();
    expect(loginRes.ok).toBe(true);
    expect(mockStoreMap.get("albiruni_biometric_secret")).toBe(
      "rotated-bio-secret"
    );

    mockedApiRequest.mockResolvedValueOnce({
      ok: false,
      status: 401,
      code: "BIOMETRIC_REVOKED",
      message: "Credential revoked",
      fieldErrors: {},
    });

    const revokedRes = await loginWithBiometrics();
    expect(revokedRes.ok).toBe(false);
    expect(await isBiometricLockEnabled()).toBe(false);
    expect(await hasStoredBiometricSecret()).toBe(false);
  });

  it("disables biometric lock and revokes credential on backend", async () => {
    mockStoreMap.set("albiruni_biometric_enabled", "1");
    mockStoreMap.set("albiruni_biometric_secret", "bio-secret-xyz");
    mockedHasHardware.mockResolvedValue(true);
    mockedIsEnrolled.mockResolvedValue(true);
    mockedSupportedTypes.mockResolvedValue([
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    ]);
    mockedAuthenticate.mockResolvedValue({ success: true });
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: {} });

    const result = await disableBiometricLock(true);
    expect(result).toEqual({ ok: true });
    expect(await isBiometricLockEnabled()).toBe(false);
    expect(mockStoreMap.has("albiruni_biometric_secret")).toBe(false);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/auth/biometric/revoke",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });
});
