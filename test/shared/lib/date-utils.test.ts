import { getLocalIsoDate, parseDecimalOrNull } from "@/shared/lib/date-utils";

describe("date-utils", () => {
  it("formats local YYYY-MM-DD without UTC drift", () => {
    const sample = new Date(2026, 11, 15, 0, 30, 0);
    expect(getLocalIsoDate(sample)).toBe("2026-12-15");
  });

  it("parses decimal strings with comma or dot safely", () => {
    expect(parseDecimalOrNull("12,5")).toBe(12.5);
    expect(parseDecimalOrNull("13.4")).toBe(13.4);
    expect(parseDecimalOrNull("   ")).toBeNull();
    expect(parseDecimalOrNull("abc")).toBeNull();
  });
});
