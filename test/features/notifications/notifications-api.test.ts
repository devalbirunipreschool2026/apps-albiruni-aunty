import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/notifications-api";
import { apiRequest } from "@/shared/api/http-client";

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;

describe("notifications-api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches paginated and unread notifications", async () => {
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: {} });

    await fetchNotifications({ page: 2, perPage: 20, unreadOnly: true });
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/notifications?page=2&per_page=20&unread_only=1"
    );
  });

  it("marks single and all notifications as read via POST endpoints", async () => {
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: {} });

    await markNotificationRead(142);
    expect(mockedApiRequest).toHaveBeenCalledWith("/notifications/142/read", {
      method: "POST",
    });

    await markAllNotificationsRead();
    expect(mockedApiRequest).toHaveBeenCalledWith("/notifications/read-all", {
      method: "POST",
    });
  });
});
