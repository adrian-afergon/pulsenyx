import { describe, it, expect, beforeEach } from "vitest";
import { PlaceService } from "@/application/services/PlaceService";
import { MockPlaceRepository } from "@/infrastructure/adapters/MockPlaceRepository";

describe("PlaceService", () => {
  let service: PlaceService;
  let repository: MockPlaceRepository;

  beforeEach(() => {
    repository = new MockPlaceRepository();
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
        expect(result.value.name).toBe("Mount Teide");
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
});
