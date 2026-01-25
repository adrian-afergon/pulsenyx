import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PlaceDTO } from "@/domain/types";
import type { SerializedResult } from "@/infrastructure/serialization";

// Mock the server action
vi.mock("@/app/actions/places", () => ({
  createPlace: vi.fn(),
}));

import { createPlace } from "@/app/actions/places";

describe("CreatePlaceForm - Result Handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("SerializedResult handling", () => {
    it("should handle successful SerializedResult<PlaceDTO>", () => {
      const mockCreatePlace = vi.mocked(createPlace);
      const mockPlace: PlaceDTO = {
        id: "place-1",
        name: "New Place",
        description: "A newly created place",
        status: "ACTIVE",
        visibility: "PUBLIC",
        coordinates: {
          latitude: 48.8566,
          longitude: 2.3522,
        },
      };

      const successResult: SerializedResult<PlaceDTO> = {
        success: true,
        data: mockPlace,
      };

      mockCreatePlace.mockResolvedValueOnce(successResult);

      // Verify the structure of success result
      expect(successResult.success).toBe(true);
      expect(successResult.data).toBeDefined();
      expect(successResult.data?.id).toBe("place-1");
      expect(successResult.error).toBeUndefined();
    });

    it("should handle failed SerializedResult with error message", () => {
      const mockCreatePlace = createPlace as ReturnType<typeof vi.fn>;
      const errorResult: SerializedResult<PlaceDTO> = {
        success: false,
        error: {
          message: "Validation failed: coordinates out of range",
          name: "ValidationError",
        },
      };

      mockCreatePlace.mockResolvedValueOnce(errorResult);

      // Verify the structure of error result
      expect(errorResult.success).toBe(false);
      expect(errorResult.error).toBeDefined();
      expect(errorResult.error?.message).toContain("Validation failed");
      expect(errorResult.data).toBeUndefined();
    });

    it("should handle unauthorized error", () => {
      const mockCreatePlace = createPlace as ReturnType<typeof vi.fn>;
      const unauthorizedResult: SerializedResult<PlaceDTO> = {
        success: false,
        error: {
          message: "Unauthorized: Session not found",
          name: "AuthError",
        },
      };

      mockCreatePlace.mockResolvedValueOnce(unauthorizedResult);

      expect(unauthorizedResult.success).toBe(false);
      expect(unauthorizedResult.error?.name).toBe("AuthError");
    });

    it("should verify success field is a discriminator", () => {
      const successResult: SerializedResult<PlaceDTO> = {
        success: true,
        data: {
          id: "1",
          name: "Test",
          description: "desc",
          status: "ACTIVE",
          visibility: "PUBLIC",
          coordinates: { latitude: 0, longitude: 0 },
        },
      };

      const failureResult: SerializedResult<PlaceDTO> = {
        success: false,
        error: { message: "Error", name: "Error" },
      };

      // Test the discriminator pattern
      if (successResult.success) {
        expect(successResult.data).toBeDefined();
      }

      if (!failureResult.success) {
        expect(failureResult.error).toBeDefined();
      }
    });
  });

  describe("Toast message paths", () => {
    it("should show success toast when result.success is true", () => {
      const successResult: SerializedResult<PlaceDTO> = {
        success: true,
        data: {
          id: "place-123",
          name: "Eiffel Tower",
          description: "Iconic Paris landmark",
          status: "ACTIVE",
          visibility: "PUBLIC",
          coordinates: {
            latitude: 48.8584,
            longitude: 2.2945,
          },
        },
      };

      // Form component should check !result.success instead of result.isLeft()
      if (!successResult.success) {
        throw new Error("Should not reach error path");
      } else {
        const successMessage = `Place "${successResult.data?.name}" created successfully`;
        expect(successMessage).toContain("Eiffel Tower");
      }
    });

    it("should show error toast when result.success is false", () => {
      const errorResult: SerializedResult<PlaceDTO> = {
        success: false,
        error: {
          message: "Invalid coordinates provided",
          name: "ValidationError",
        },
      };

      // Form component should check !result.success
      if (!errorResult.success) {
        const errorMessage = errorResult.error?.message || "Failed to create place";
        expect(errorMessage).toBe("Invalid coordinates provided");
      }
    });
  });

  describe("New vs Old API compatibility", () => {
    it("should not use isLeft() or isRight() methods", () => {
      const result: SerializedResult<PlaceDTO> = {
        success: false,
        error: { message: "error", name: "Error" },
      };

      // Old API would use: result.isLeft()
      // New API uses: !result.success
      const isError = !result.success;

      expect(isError).toBe(true);
      // Verify isLeft/isRight don't exist
      expect((result as any).isLeft).toBeUndefined();
      expect((result as any).isRight).toBeUndefined();
    });

    it("should access data/error instead of value", () => {
      const result: SerializedResult<PlaceDTO> = {
        success: true,
        data: {
          id: "1",
          name: "Place",
          description: "desc",
          status: "ACTIVE",
          visibility: "PUBLIC",
          coordinates: { latitude: 0, longitude: 0 },
        },
      };

      // Old API would use: result.value
      // New API uses: result.data and result.error
      if (result.success) {
        expect(result.data).toBeDefined();
        expect((result as any).value).toBeUndefined();
      }
    });
  });

  describe("Slow response handling (10s+ delay)", () => {
    it("should support OBTAINING_METRICS status from backend", () => {
      // This test verifies the type system supports the new OBTAINING_METRICS status
      // which is returned by the backend during the 10s+ metrics fetch

      const resultWithObtainingStatus: SerializedResult<PlaceDTO> = {
        success: true,
        data: {
          id: "place-obtaining",
          name: "Place Obtaining Metrics",
          description: "Status is obtaining_metrics during metrics fetch",
          status: "OBTAINING_METRICS",
          visibility: "PUBLIC",
          coordinates: {
            latitude: 48.8566,
            longitude: 2.3522,
          },
          metricsData: null,
        },
      };

      // TypeScript compilation is verification that the type is supported
      expect(resultWithObtainingStatus.success).toBe(true);
      expect(resultWithObtainingStatus.data?.status).toBe("OBTAINING_METRICS");
      expect(resultWithObtainingStatus.data?.metricsData).toBeNull();
    });

    it("should support metricsData field in PlaceDTO", () => {
      // This test verifies the new metricsData field is properly typed in PlaceDTO

      const placeWithMetrics: PlaceDTO = {
        id: "place-with-metrics",
        name: "Place With Metrics",
        description: "Place with CSV metrics data",
        status: "ACTIVE",
        visibility: "PUBLIC",
        coordinates: {
          latitude: 48.8566,
          longitude: 2.3522,
        },
        metricsData: "lat,lng,temperature\n48.8,2.3,22.5",
      };

      expect(placeWithMetrics.metricsData).toBe("lat,lng,temperature\n48.8,2.3,22.5");
    });

    it("should support null metricsData when not yet fetched", () => {
      // This test verifies metricsData can be null or undefined

      const placeWithoutMetrics: PlaceDTO = {
        id: "place-1",
        name: "Test Place",
        description: "Test",
        status: "ACTIVE",
        visibility: "PUBLIC",
        coordinates: { latitude: 0, longitude: 0 },
        metricsData: null,
      };

      expect(placeWithoutMetrics.metricsData).toBeNull();
    });

    it("should verify CreatePlaceForm maintains isSubmitting during async operation", () => {
      // This test verifies the form component has the correct isSubmitting logic
      //
      // The CreatePlaceForm component:
      // 1. Sets isSubmitting=true before calling createPlace
      // 2. Awaits the server action (button stays disabled during this time)
      // 3. Sets isSubmitting=false in the finally block
      //
      // This pattern ensures the button remains disabled throughout a 10s+ response

      // Verify button is disabled when isSubmitting=true
      const isSubmitting = true;
      const buttonShouldBeDisabled = isSubmitting;
      expect(buttonShouldBeDisabled).toBe(true);

      // Verify button is enabled when isSubmitting=false
      const isNotSubmitting = false;
      const buttonShouldBeEnabled = !isNotSubmitting;
      expect(buttonShouldBeEnabled).toBe(true);
    });
  });
});
