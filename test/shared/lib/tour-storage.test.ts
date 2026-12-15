import {
  hasSeenScreenTour,
  markScreenTourSeen,
  resetScreenTour,
} from "@/shared/lib/tour-storage";

const mockTourMap = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockTourMap.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockTourMap.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockTourMap.delete(key);
  }),
}));

describe("tour-storage", () => {
  beforeEach(() => {
    mockTourMap.clear();
    jest.clearAllMocks();
  });

  it("returns false before first visit and true after marking seen", async () => {
    expect(await hasSeenScreenTour("dashboard")).toBe(false);
    await markScreenTourSeen("dashboard");
    expect(await hasSeenScreenTour("dashboard")).toBe(true);
  });

  it("allows replaying first-visit state when resetScreenTour is called", async () => {
    await markScreenTourSeen("daily-reports");
    expect(await hasSeenScreenTour("daily-reports")).toBe(true);

    await resetScreenTour("daily-reports");
    expect(await hasSeenScreenTour("daily-reports")).toBe(false);
  });
});
