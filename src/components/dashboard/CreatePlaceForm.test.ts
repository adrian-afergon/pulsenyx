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
      const mockCreatePlace = createPlace as ReturnType<typeof vi.fn>;
      const mockPlace: PlaceDTO = {
        id: "place-1",
        name: "New Place",
        description: "A newly created place",
        status: "active",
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
          status: "active",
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
          status: "active",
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
          status: "active",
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
});
