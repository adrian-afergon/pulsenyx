import { beforeEach, describe, expect, it } from "vitest";
import { CreatePlaceUseCase } from "@/application/use-cases/CreatePlaceUseCase";
import { PlaceVisibility } from "@/domain/PlaceVisibility";
import { MockPlaceAdapter } from "@/infrastructure/adapters/MockPlaceAdapter";

describe("CreatePlaceUseCase", () => {
  let useCase: CreatePlaceUseCase;
  let repository: MockPlaceAdapter;
  const userId = "test-user-123";

  beforeEach(() => {
    repository = new MockPlaceAdapter();
    useCase = new CreatePlaceUseCase(repository);
  });

  describe("execute", () => {
    it("should create a place successfully with valid input", async () => {
      const input = {
        name: "Test Mountain",
        description: "A beautiful mountain for testing",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const place = result.value;
        expect(place.name).toBe("Test Mountain");
        expect(place.description).toBe("A beautiful mountain for testing");
        expect(place.coordinates.latitude).toBe(40.7128);
        expect(place.coordinates.longitude).toBe(-74.006);
        expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
        expect(place.id).toBeDefined();
      }
    });

    it("should fail with invalid coordinates (latitude out of range)", async () => {
      const input = {
        name: "Test Place",
        description: "Test description",
        latitude: 100, // Invalid: must be between -90 and 90
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("Latitude");
      }
    });

    it("should fail with invalid coordinates (longitude out of range)", async () => {
      const input = {
        name: "Test Place",
        description: "Test description",
        latitude: 40.7128,
        longitude: 200, // Invalid: must be between -180 and 180
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("Longitude");
      }
    });

    it("should persist the place to repository", async () => {
      const input = {
        name: "Persistent Place",
        description: "Testing repository persistence",
        latitude: 28.2722,
        longitude: -16.6431,
        visibility: PlaceVisibility.PRIVATE,
      };

      const createResult = await useCase.execute(input, userId);

      expect(createResult.isRight()).toBe(true);

      if (createResult.isRight()) {
        const createdPlace = createResult.value;
        // Verify we can retrieve the user's places
        const userPlacesResult = await repository.getUserPlaces(userId);

        expect(userPlacesResult.isRight()).toBe(true);
        if (userPlacesResult.isRight()) {
          const userPlaces = userPlacesResult.value;
          expect(userPlaces.length).toBe(1);
          expect(userPlaces[0].id).toBe(createdPlace.id);
          expect(userPlaces[0].name).toBe("Persistent Place");
        }
      }
    });

    it("should handle empty name", async () => {
      const input = {
        name: "",
        description: "Test description",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("empty");
      }
    });

    it("should handle empty description", async () => {
      const input = {
        name: "Test Place",
        description: "",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("empty");
      }
    });

    it("should create multiple places for the same user", async () => {
      const input1 = {
        name: "First Place",
        description: "First place for user",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const input2 = {
        name: "Second Place",
        description: "Second place for user",
        latitude: 51.5074,
        longitude: -0.1278,
        visibility: PlaceVisibility.PRIVATE,
      };

      const result1 = await useCase.execute(input1, userId);
      const result2 = await useCase.execute(input2, userId);

      expect(result1.isRight()).toBe(true);
      expect(result2.isRight()).toBe(true);

      const userPlacesResult = await repository.getUserPlaces(userId);
      expect(userPlacesResult.isRight()).toBe(true);
      if (userPlacesResult.isRight()) {
        expect(userPlacesResult.value.length).toBe(2);
      }
    });
  });
});
