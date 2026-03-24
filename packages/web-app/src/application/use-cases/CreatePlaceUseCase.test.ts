import { beforeEach, describe, expect, it } from "vitest";
import type { Place } from "../../domain/Place";
import { PlaceStatus } from "../../domain/PlaceStatus";
import { PlaceVisibility } from "../../domain/PlaceVisibility";
import type { AnalyzesService } from "../../domain/ports/AnalyzesService";
import type { MetricsRepository } from "../../domain/ports/MetricsRepository";
import { MockPlaceAdapter } from "../../infrastructure/adapters/MockPlaceAdapter";
import { Either } from "../../infrastructure/Either";
import { CreatePlaceUseCase } from "./CreatePlaceUseCase";

// Mock MetricsRepository implementation
class MockMetricsRepository implements MetricsRepository {
  private shouldFail = false;
  private metricsData = '{"temperature": 20, "humidity": 60}';

  setFail(fail: boolean) {
    this.shouldFail = fail;
  }

  setMetricsData(data: string) {
    this.metricsData = data;
  }

  async getMetricsForPlace(_placeId: string, _latitude: number, _longitude: number): Promise<Either<Error, string>> {
    if (this.shouldFail) {
      return Either.left(new Error("Failed to fetch metrics"));
    }
    return Either.right(this.metricsData);
  }
}

// Mock AnalyzesService implementation
class MockAnalyzesService implements AnalyzesService {
  private shouldFail = false;

  setShouldFail(fail: boolean) {
    this.shouldFail = fail;
  }

  async createProject(_place: Place, _metricsData: string): Promise<Either<Error, void>> {
    if (this.shouldFail) {
      return Either.left(new Error("Failed to create analysis project"));
    }
    return Either.right(void 0);
  }
}

describe("CreatePlaceUseCase", () => {
  let useCase: CreatePlaceUseCase;
  let placeRepository: MockPlaceAdapter;
  let metricsRepository: MockMetricsRepository;
  let analyzesService: MockAnalyzesService;
  const userId = "test-user-123";

  beforeEach(() => {
    placeRepository = new MockPlaceAdapter();
    metricsRepository = new MockMetricsRepository();
    analyzesService = new MockAnalyzesService();
    useCase = new CreatePlaceUseCase(placeRepository, metricsRepository, analyzesService);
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
        expect(place.status).toBe(PlaceStatus.ACTIVE);
        expect(place.metricsData).toBeDefined();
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
        const userPlacesResult = await placeRepository.getUserPlaces(userId);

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

      const userPlacesResult = await placeRepository.getUserPlaces(userId);
      expect(userPlacesResult.isRight()).toBe(true);
      if (userPlacesResult.isRight()) {
        expect(userPlacesResult.value.length).toBe(2);
      }
    });

    it("should return ACTIVE status and metrics data on successful metrics fetch", async () => {
      metricsRepository.setMetricsData('{"temp": 25, "humidity": 65}');

      const input = {
        name: "Metrics Test Place",
        description: "Testing metrics integration",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const place = result.value;
        expect(place.status).toBe(PlaceStatus.ACTIVE);
        expect(place.metricsData).toBe('{"temp": 25, "humidity": 65}');
      }
    });

    it("should return error when metrics fetch fails", async () => {
      metricsRepository.setFail(true);

      const input = {
        name: "Metrics Failure Place",
        description: "Testing metrics failure",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("Failed to fetch metrics");
      }
    });

    it("should include metricsData in toDTO output", async () => {
      const input = {
        name: "DTO Metrics Place",
        description: "Testing DTO serialization",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const place = result.value;
        const dto = place.toDTO();
        expect(dto.metricsData).toBeDefined();
      }
    });

    it("should set place status to PROJECT_CREATION_FAILED when analyzes service fails", async () => {
      analyzesService.setShouldFail(true);

      const input = {
        name: "Analysis Failure Place",
        description: "Testing analysis failure handling",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const place = result.value;
        expect(place.status).toBe(PlaceStatus.PROJECT_CREATION_FAILED);
        expect(place.metricsData).toBeDefined();
      }
    });

    it("should save place with PROJECT_CREATION_FAILED status on analyzes service failure", async () => {
      analyzesService.setShouldFail(true);

      const input = {
        name: "Saved Failed Analysis Place",
        description: "Testing failed analysis persistence",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const createResult = await useCase.execute(input, userId);

      expect(createResult.isRight()).toBe(true);

      if (createResult.isRight()) {
        const createdPlace = createResult.value;
        // Verify the place was saved with PROJECT_CREATION_FAILED status
        const userPlacesResult = await placeRepository.getUserPlaces(userId);

        expect(userPlacesResult.isRight()).toBe(true);
        if (userPlacesResult.isRight()) {
          const userPlaces = userPlacesResult.value;
          expect(userPlaces.length).toBe(1);
          expect(userPlaces[0].id).toBe(createdPlace.id);
          expect(userPlaces[0].status).toBe(PlaceStatus.PROJECT_CREATION_FAILED);
        }
      }
    });

    it("should not propagate analyzes service error to caller on failure", async () => {
      analyzesService.setShouldFail(true);

      const input = {
        name: "No Error Propagation Place",
        description: "Testing error handling gracefully",
        latitude: 40.7128,
        longitude: -74.006,
        visibility: PlaceVisibility.PUBLIC,
      };

      const result = await useCase.execute(input, userId);

      // Should return Right with PROJECT_CREATION_FAILED status, not propagate error
      expect(result.isRight()).toBe(true);
    });
  });
});
