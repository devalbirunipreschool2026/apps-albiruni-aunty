import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { compressImageForUpload } from "@/shared/lib/image-compressor";

const mockResize = jest.fn();
const mockSaveAsync = jest.fn();
const mockRenderAsync = jest.fn();
const mockFileSize = jest.fn();

jest.mock("expo-image-manipulator", () => ({
  SaveFormat: {
    JPEG: "jpeg",
  },
  ImageManipulator: {
    manipulate: jest.fn(),
  },
}));

jest.mock("expo-file-system", () => ({
  File: jest.fn().mockImplementation(() => ({
    exists: true,
    get size() {
      return mockFileSize();
    },
  })),
}));

const mockedManipulate = ImageManipulator.manipulate as jest.Mock;

describe("compressImageForUpload", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRenderAsync.mockResolvedValue({ saveAsync: mockSaveAsync });
    const context = {
      resize: mockResize,
      renderAsync: mockRenderAsync,
    };
    mockResize.mockReturnValue(context);
    mockedManipulate.mockReturnValue(context);
  });

  it("compresses photo with pass-1 width 1200 and jpeg quality 0.72", async () => {
    mockSaveAsync.mockResolvedValueOnce({ uri: "file:///compressed-1.jpg" });
    mockFileSize.mockReturnValue(450_000);

    const asset = await compressImageForUpload("file:///raw-1.jpg", {
      filePrefix: "daily-report",
      maxWidth: 1200,
    });

    expect(mockResize).toHaveBeenCalledWith({ width: 1200 });
    expect(mockSaveAsync).toHaveBeenCalledWith({
      compress: 0.72,
      format: SaveFormat.JPEG,
    });
    expect(asset.uri).toBe("file:///compressed-1.jpg");
    expect(asset.type).toBe("image/jpeg");
    expect(asset.name).toContain("daily-report-");
  });

  it("skips resize when sourceWidth is smaller than maxWidth", async () => {
    mockSaveAsync.mockResolvedValueOnce({ uri: "file:///small.jpg" });
    mockFileSize.mockReturnValue(120_000);

    await compressImageForUpload("file:///small-raw.jpg", {
      filePrefix: "guru-profile",
      maxWidth: 640,
      sourceWidth: 500,
    });

    expect(mockResize).not.toHaveBeenCalled();
    expect(mockSaveAsync).toHaveBeenCalledWith({
      compress: 0.72,
      format: SaveFormat.JPEG,
    });
  });

  it("applies adaptive pass-2 compression when pass-1 exceeds 1.8 MB", async () => {
    mockSaveAsync
      .mockResolvedValueOnce({ uri: "file:///large-pass-1.jpg" })
      .mockResolvedValueOnce({ uri: "file:///compact-pass-2.jpg" });
    mockFileSize
      .mockReturnValueOnce(2_400_000)
      .mockReturnValueOnce(980_000);

    const asset = await compressImageForUpload("file:///huge-raw.jpg", {
      maxWidth: 1200,
    });

    expect(mockResize).toHaveBeenNthCalledWith(1, { width: 1200 });
    expect(mockResize).toHaveBeenNthCalledWith(2, { width: 864 });
    expect(mockSaveAsync).toHaveBeenNthCalledWith(2, {
      compress: 0.52,
      format: SaveFormat.JPEG,
    });
    expect(asset.uri).toBe("file:///compact-pass-2.jpg");
  });

  it("throws when photo still exceeds 1.8 MB after pass-2", async () => {
    mockSaveAsync
      .mockResolvedValueOnce({ uri: "file:///too-big-1.jpg" })
      .mockResolvedValueOnce({ uri: "file:///too-big-2.jpg" });
    mockFileSize
      .mockReturnValueOnce(3_100_000)
      .mockReturnValueOnce(2_050_000);

    await expect(compressImageForUpload("file:///massive.jpg")).rejects.toThrow();
  });
});
