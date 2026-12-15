import {
  extractNotificationId,
  resolveNotificationTargetRoute,
} from "@/shared/lib/notification-routing";

describe("notification-routing", () => {
  it("extracts numeric notification_id from string or number payload", () => {
    expect(extractNotificationId({ notification_id: "142" })).toBe(142);
    expect(extractNotificationId({ notification_id: 99 })).toBe(99);
    expect(extractNotificationId({ notification_id: "abc" })).toBeNull();
    expect(extractNotificationId(undefined)).toBeNull();
  });

  it("maps guru list, detail, and inbox target URLs accurately", () => {
    expect(resolveNotificationTargetRoute("/guru/daily-reports/12")).toBe(
      "/daily-report/12"
    );
    expect(resolveNotificationTargetRoute("/guru/daily-reports")).toBe(
      "/(tabs)/daily-reports"
    );
    expect(resolveNotificationTargetRoute("/guru/rapors/7")).toBe("/rapor/7");
    expect(resolveNotificationTargetRoute("/guru/rapors")).toBe("/(tabs)/rapors");
    expect(resolveNotificationTargetRoute("/guru/absensi")).toBe(
      "/(tabs)/absensi"
    );
    expect(resolveNotificationTargetRoute("/guru/rencana/5")).toBe(
      "/rencana/5"
    );
    expect(resolveNotificationTargetRoute("/notifications")).toBe(
      "/notifications"
    );
  });

  it("falls back to data.target_url or data.url when direct url is omitted", () => {
    expect(
      resolveNotificationTargetRoute("", {
        target_url: "/guru/daily-reports/33",
      })
    ).toBe("/daily-report/33");
    expect(
      resolveNotificationTargetRoute(undefined, {
        url: "/guru/absensi",
      })
    ).toBe("/(tabs)/absensi");
  });
});
