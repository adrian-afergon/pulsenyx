import { beforeEach, describe, expect, it } from "vitest";
import { InvalidPlaceId, NetworkError, SimulatorTimeout } from "../../domain/errors/MetricsError";
import type { MetricsRepository } from "../../domain/ports/MetricsRepository";
import { Either as EitherModule } from "../../infrastructure/Either";
import { GetPlaceMetricsUseCase } from "./GetPlaceMetricsUseCase";

// Mock repository
class MockMetricsRepository implements MetricsRepository {
  private shouldFail: boolean = false;
  private errorType: "network" | "timeout" = "network";
  private responseData: string = "test,data\nvalue1,value2";

  setShouldFail(fail: boolean, errorType?: "network" | "timeout"): void {
    this.shouldFail = fail;
    if (errorType) {
      this.errorType = errorType;
    }
  }

  setResponseData(data: string): void {
    this.responseData = data;
  }

  async getMetricsForPlace(
    _placeId: string,
    _latitude: number,
    _longitude: number
  ): Promise<import("@/infrastructure/Either").Either<Error, string>> {
    if (this.shouldFail) {
      if (this.errorType === "timeout") {
        return EitherModule.left(new SimulatorTimeout());
      }
      return EitherModule.left(new NetworkError());
    }
    return EitherModule.right(this.responseData);
  }
}

describe("GetPlaceMetricsUseCase", () => {
  let useCase: GetPlaceMetricsUseCase;
  let mockRepository: MockMetricsRepository;

  beforeEach(() => {
    mockRepository = new MockMetricsRepository();
    useCase = new GetPlaceMetricsUseCase(mockRepository);
  });

  describe("execute", () => {
    it("should return CSV data for valid placeId", async () => {
      mockRepository.setResponseData("timestamp,value\n2024-01-25T10:00:00Z,42");

      const result = await useCase.execute("place-123", 40.7128, -74.006);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toBe("timestamp,value\n2024-01-25T10:00:00Z,42");
      }
    });

    it("should return InvalidPlaceId error for empty placeId", async () => {
      const result = await useCase.execute("", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(InvalidPlaceId);
        expect(result.value.message).toContain("Invalid place ID format");
      }
    });

    it("should return InvalidPlaceId error for whitespace-only placeId", async () => {
      const result = await useCase.execute("   ", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(InvalidPlaceId);
        expect(result.value.message).toContain("Invalid place ID format");
      }
    });

    it("should return InvalidPlaceId error for null-like placeId", async () => {
      const result = await useCase.execute(null as any, 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(InvalidPlaceId);
      }
    });

    it("should propagate NetworkError from repository", async () => {
      mockRepository.setShouldFail(true, "network");

      const result = await useCase.execute("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(NetworkError);
      }
    });

    it("should propagate SimulatorTimeout from repository", async () => {
      mockRepository.setShouldFail(true, "timeout");

      const result = await useCase.execute("place-123", 40.7128, -74.006);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value).toBeInstanceOf(SimulatorTimeout);
      }
    });

    it("should handle valid placeId with alphanumeric characters", async () => {
      mockRepository.setResponseData("data1,data2");

      const result = await useCase.execute("place-abc123-xyz", 40.7128, -74.006);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toBe("data1,data2");
      }
    });

    it("should handle valid placeId with special characters like dashes and underscores", async () => {
      const validIds = ["place_123", "place-456", "place.789", "placeXYZ"];

      for (const placeId of validIds) {
        const result = await useCase.execute(placeId, 40.7128, -74.006);
        expect(result.isRight()).toBe(true);
      }
    });

    it("should orchestrate repository correctly", async () => {
      const testData = "col1,col2,col3\nval1,val2,val3";
      mockRepository.setResponseData(testData);

      const result = await useCase.execute("test-place", 40.7128, -74.006);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toBe(testData);
      }
    });
  });
});
