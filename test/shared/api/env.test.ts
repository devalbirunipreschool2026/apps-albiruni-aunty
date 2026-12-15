describe("env config", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("reads valid API and S3 URLs from environment variables", () => {
    process.env.EXPO_PUBLIC_API_BASE_URL = "https://api.example.com/api/v1/";
    process.env.EXPO_PUBLIC_S3_MEDIA_BASE_URL = "https://cdn.example.com/media/";

    const { getApiBaseUrl, getS3MediaBaseUrl } =
      jest.requireActual<typeof import("@/shared/api/env")>("@/shared/api/env");

    expect(getApiBaseUrl()).toBe("https://api.example.com/api/v1");
    expect(getS3MediaBaseUrl()).toBe("https://cdn.example.com/media");
  });

  it("throws when EXPO_PUBLIC_API_BASE_URL is missing", () => {
    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    process.env.EXPO_PUBLIC_S3_MEDIA_BASE_URL = "https://cdn.example.com/media";

    const { getApiBaseUrl } =
      jest.requireActual<typeof import("@/shared/api/env")>("@/shared/api/env");

    expect(() => getApiBaseUrl()).toThrow("EXPO_PUBLIC_API_BASE_URL");
  });
});
