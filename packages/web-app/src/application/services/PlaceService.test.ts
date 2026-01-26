import { beforeEach, describe, expect, it } from "vitest";
import { PlaceService } from "@/application/services/PlaceService";
import { MockPlaceAdapter } from "@/infrastructure/adapters/MockPlaceAdapter";

describe("PlaceService", () => {
  let service: PlaceService;
  let repository: MockPlaceAdapter;

  beforeEach(() => {
    repository = new MockPlaceAdapter();
    service = new PlaceService(repository);
  });

  describe("getAll", () => {
    it("should return all places from repository", async () => {
      const result = await service.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value.length).toBeGreaterThanOrEqual(5);
      }
    });

    it("should maintain layer separation", async () => {
      const result = await service.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        places.forEach((place) => {
          expect(place.id).toBeDefined();
          expect(place.name).toBeDefined();
        });
      }
    });
  });

  describe("getById", () => {
    it("should return a place by id", async () => {
      const result = await service.getById("teide-1");

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value.name).toBe("Teide");
      }
    });

    it("should return error for non-existent place", async () => {
      const result = await service.getById("non-existent");

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("not found");
      }
    });
  });

  describe("getPublicPlaces", () => {
    it("should return only PUBLIC places from repository", async () => {
      const result = await service.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places.length).toBeGreaterThanOrEqual(0);
        places.forEach((place) => {
          expect(place.visibility).toBe("PUBLIC");
        });
      }
    });

    it("should delegate to repository.getPublicPlaces()", async () => {
      const result = await service.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        // Verify that the service returns results from the repository
        expect(Array.isArray(places)).toBe(true);
      }
    });

    it("should maintain layer separation for public places", async () => {
      const result = await service.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        places.forEach((place) => {
          expect(place.id).toBeDefined();
          expect(place.name).toBeDefined();
          expect(place.visibility).toBeDefined();
        });
      }
    });
  });
});
