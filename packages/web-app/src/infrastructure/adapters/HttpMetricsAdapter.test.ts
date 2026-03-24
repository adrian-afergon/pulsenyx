import { beforeEach, describe, expect, it, vi } from "vitest";
import { NetworkError, SimulatorTimeout } from "../../domain/errors/MetricsError";
import { HttpMetricsAdapter } from "./HttpMetricsAdapter";

// Mock fetch globally
global.fetch = vi.fn();

describe("HttpMetricsAdapter", () => {
  let adapter: HttpMetricsAdapter;

  beforeEach(() => {
    vi.clearAllMocks();
    adapter = new HttpMetricsAdapter("http://test-simulator:4000", 1000);
  });

  describe("getMetricsForPlace", () => {
    it("should return CSV data on successful response", async () => {
      const csvData = "header1,header2\nvalue1,value2";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(csvData),
      });

      const result = await adapter.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toBe(csvData);
      }
    });

    it("should return NetworkError on non-ok response", async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: vi.fn().mockResolvedValueOnce("Internal Server Error"),
      });

      const result = await adapter.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(NetworkError);
        expect(result.value.message).toContain("500");
      }
    });

    it("should return SimulatorTimeout on request abort (timeout)", async () => {
      const abortError = new Error("AbortError");
      abortError.name = "AbortError";
      (global.fetch as any).mockRejectedValueOnce(abortError);

      const result = await adapter.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(SimulatorTimeout);
        expect(result.value.message).toContain("timed out");
      }
    });

    it("should return NetworkError on TypeError (network issues)", async () => {
      const networkError = new TypeError("Failed to fetch");
      (global.fetch as any).mockRejectedValueOnce(networkError);

      const result = await adapter.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(NetworkError);
        expect(result.value.message).toContain("Network error");
      }
    });

    it("should handle timeout with custom timeout value", async () => {
      const adapter2 = new HttpMetricsAdapter("http://test:4000", 500);
      const abortError = new Error("AbortError");
      abortError.name = "AbortError";
      (global.fetch as any).mockRejectedValueOnce(abortError);

      const result = await adapter2.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(SimulatorTimeout);
        expect(result.value.message).toContain("500ms");
      }
    });

    it("should POST to correct endpoint with placeId and coordinates", async () => {
      const csvData = "test,data";
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(csvData),
      });

      await adapter.getMetricsForPlace("place-456", 40.7128, -74.006);

      expect(global.fetch).toHaveBeenCalledWith(
        "http://test-simulator:4000/metrics",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ placeId: "place-456", latitude: 40.7128, longitude: -74.006 }),
        })
      );
    });

    it("should handle empty response text", async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValueOnce(""),
      });

      const result = await adapter.getMetricsForPlace("place-123", 40.7128, -74.006);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toBe("");
      }
    });
  });
});
