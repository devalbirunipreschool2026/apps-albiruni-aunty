import {
  fetchGuruAttendance,
  fetchGuruDashboard,
  submitGuruCheckIn,
  submitGuruCheckOut,
} from "@/features/attendance/attendance-api";
import { apiRequest } from "@/shared/api/http-client";

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;

describe("attendance-api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches guru dashboard and attendance endpoints", async () => {
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: { data: {} } });

    await fetchGuruDashboard();
    expect(mockedApiRequest).toHaveBeenCalledWith("/guru/dashboard");

    await fetchGuruAttendance();
    expect(mockedApiRequest).toHaveBeenCalledWith("/guru/absensi");
  });

  it("trims check-in note or sends null when empty", async () => {
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: { data: {} } });

    await submitGuruCheckIn("   Piket pagi   ");
    expect(mockedApiRequest).toHaveBeenCalledWith("/guru/absensi/check-in", {
      method: "POST",
      body: { catatan: "Piket pagi" },
    });

    await submitGuruCheckIn("   ");
    expect(mockedApiRequest).toHaveBeenCalledWith("/guru/absensi/check-in", {
      method: "POST",
      body: { catatan: null },
    });
  });

  it("submits check-out note cleanly", async () => {
    mockedApiRequest.mockResolvedValue({ ok: true, status: 200, data: { data: {} } });

    await submitGuruCheckOut("Selesai kelas sore");
    expect(mockedApiRequest).toHaveBeenCalledWith("/guru/absensi/check-out", {
      method: "POST",
      body: { catatan: "Selesai kelas sore" },
    });
  });
});
