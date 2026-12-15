import Constants from "expo-constants";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { apiRequest } from "@/shared/api/http-client";
import type { ApiResponse, AuthUser } from "@/shared/api/types";

export interface BiometricLoginPayload {
  device_id: string;
  biometric_token: string;
  device_name: string;
  expected_role: "guru";
}

export interface BiometricLoginResponse {
  token: string;
  biometric_token?: string;
  user: AuthUser;
}

export function resolveDeviceName(): string {
  return Device.modelName ?? Constants.deviceName ?? `${Platform.OS}-device`;
}

export async function enrollBiometricDevice(
  deviceId: string
): Promise<ApiResponse<{ biometric_token?: string }>> {
  return apiRequest<{ biometric_token?: string }>("/auth/biometric/enroll", {
    method: "POST",
    timeoutMs: 6000,
    body: {
      device_id: deviceId,
      device_name: resolveDeviceName(),
      platform: Platform.OS,
    },
  });
}

export async function loginBiometricDevice(
  deviceId: string,
  biometricToken: string
): Promise<ApiResponse<BiometricLoginResponse>> {
  return apiRequest<BiometricLoginResponse>("/auth/biometric/login", {
    method: "POST",
    skipAuth: true,
    timeoutMs: 10000,
    body: {
      device_id: deviceId,
      biometric_token: biometricToken,
      device_name: resolveDeviceName(),
      expected_role: "guru",
    },
  });
}

export async function revokeBiometricDevice(
  deviceId: string
): Promise<ApiResponse<{ message?: string }>> {
  return apiRequest<{ message?: string }>("/auth/biometric/revoke", {
    method: "DELETE",
    timeoutMs: 5000,
    body: { device_id: deviceId },
  });
}
