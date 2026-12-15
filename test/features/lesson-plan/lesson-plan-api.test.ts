import {
  fetchLessonPlanDetail,
  fetchLessonPlans,
} from "@/features/lesson-plan/lesson-plan-api";
import { apiRequest } from "@/shared/api/http-client";

jest.mock("@/shared/api/http-client", () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.Mock;

describe("lesson-plan-api", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("builds lesson plan list endpoint with optional day filter", async () => {
    mockedApiRequest.mockResolvedValue({
      ok: true,
      status: 200,
      data: { data: [], meta: { current_page: 1, last_page: 1 } },
    });

    await fetchLessonPlans("", 1);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/guru/rencana-pembelajaran?page=1"
    );

    await fetchLessonPlans("senin", 2);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/guru/rencana-pembelajaran?page=2&hari=senin"
    );
  });

  it("fetches lesson plan detail by id", async () => {
    mockedApiRequest.mockResolvedValue({
      ok: true,
      status: 200,
      data: { data: { id: 7 } },
    });

    await fetchLessonPlanDetail(7);
    expect(mockedApiRequest).toHaveBeenCalledWith(
      "/guru/rencana-pembelajaran/7"
    );
  });
});
