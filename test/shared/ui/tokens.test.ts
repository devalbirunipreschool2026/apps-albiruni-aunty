import { darkPalette, lightPalette, touchTarget } from "@/shared/ui/tokens";

describe("design tokens", () => {
  it("enforces >= 48dp minimum touch targets", () => {
    expect(touchTarget.min).toBeGreaterThanOrEqual(48);
    expect(touchTarget.compactChip).toBeGreaterThanOrEqual(48);
  });

  it("keeps light and dark palettes aligned", () => {
    expect(lightPalette.isDark).toBe(false);
    expect(darkPalette.isDark).toBe(true);
    expect(Object.keys(lightPalette).sort()).toEqual(
      Object.keys(darkPalette).sort()
    );
  });
});
