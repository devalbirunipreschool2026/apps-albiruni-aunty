import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOUR_KEY_PREFIX = "albiruni_tour_seen_";
const webFallbackSet = new Set<string>();

function sanitizeKey(screenKey: string): string {
  return `${TOUR_KEY_PREFIX}${screenKey.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}

export async function hasSeenScreenTour(screenKey: string): Promise<boolean> {
  const storageKey = sanitizeKey(screenKey);
  if (Platform.OS === "web") {
    return webFallbackSet.has(storageKey);
  }
  try {
    const val = await SecureStore.getItemAsync(storageKey);
    return val === "1";
  } catch {
    return true;
  }
}

export async function markScreenTourSeen(screenKey: string): Promise<void> {
  const storageKey = sanitizeKey(screenKey);
  if (Platform.OS === "web") {
    webFallbackSet.add(storageKey);
    return;
  }
  try {
    await SecureStore.setItemAsync(storageKey, "1");
  } catch {
    return;
  }
}

export async function resetScreenTour(screenKey: string): Promise<void> {
  const storageKey = sanitizeKey(screenKey);
  if (Platform.OS === "web") {
    webFallbackSet.delete(storageKey);
    return;
  }
  try {
    await SecureStore.deleteItemAsync(storageKey);
  } catch {
    return;
  }
}
