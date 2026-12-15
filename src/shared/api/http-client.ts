import { getApiBaseUrl } from "@/shared/api/env";
import type { ApiResponse } from "@/shared/api/types";
import { readAuthToken } from "@/shared/storage/token-storage";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
  token?: string | null;
  skipAuth?: boolean;
  timeoutMs?: number;
}

type UnauthorizedHandler = () => void | Promise<void>;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(
  handler: UnauthorizedHandler
): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

const DEFAULT_TIMEOUT_MS = 20000;

interface RawErrorPayload {
  code?: string;
  message?: string;
  email?: string;
  errors?: Record<string, string[]>;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const baseUrl = getApiBaseUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalized}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (!options.skipAuth) {
    const token = options.token ?? (await readAuthToken());
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let bodyPayload: BodyInit | undefined;
  if (options.formData) {
    bodyPayload = options.formData;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    bodyPayload = JSON.stringify(options.body);
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body: bodyPayload,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 && !options.skipAuth && unauthorizedHandler) {
        await unauthorizedHandler();
      }

      let code = `HTTP_${response.status}`;
      let message = "Permintaan gagal diproses.";
      let email: string | undefined;
      let fieldErrors: Record<string, string[]> = {};

      try {
        const parsed = (await response.json()) as RawErrorPayload;
        if (parsed.code) {
          code = parsed.code;
        }
        if (parsed.message) {
          message = parsed.message;
        }
        if (parsed.email) {
          email = parsed.email;
        }
        if (parsed.errors) {
          fieldErrors = parsed.errors;
        }
      } catch {
        message = response.statusText || message;
      }

      return {
        ok: false,
        status: response.status,
        code,
        message,
        email,
        fieldErrors,
      };
    }

    const data = (await response.json()) as T;
    return {
      ok: true,
      status: response.status,
      data,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return {
        ok: false,
        status: 0,
        code: "REQUEST_TIMEOUT",
        message: "Waktu permintaan ke server habis. Silakan coba lagi.",
        fieldErrors: {},
      };
    }

    return {
      ok: false,
      status: 0,
      code: "NETWORK_ERROR",
      message: "Tidak dapat terhubung ke server Al-Biruni.",
      fieldErrors: {},
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
