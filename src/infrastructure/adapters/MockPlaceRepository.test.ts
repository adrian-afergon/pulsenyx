import { describe, it, expect, beforeEach } from "vitest";
import { MockPlaceRepository } from "@/infrastructure/adapters/MockPlaceRepository";
import { PlaceStatus } from "@/domain/PlaceStatus";

describe("MockPlaceRepository", () => {
  let repository: MockPlaceRepository;

  beforeEach(() => {
    repository = new MockPlaceRepository();
  });

  describe("getAll", () => {
    it("should return all places", async () => {
      const result = await repository.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places.length).toBeGreaterThanOrEqual(5);
      }
    });

    it("should return places with all required fields", async () => {
      const result = await repository.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        places.forEach((place) => {
          expect(place.id).toBeDefined();
          expect(place.name).toBeDefined();
          expect(place.description).toBeDefined();
          expect(place.status).toBeDefined();
          expect(place.coordinates).toBeDefined();
          expect(place.coordinates.latitude).toBeDefined();
          expect(place.coordinates.longitude).toBeDefined();
        });
      }
    });

    it("should return realistic Tenerife locations", async () => {
      const result = await repository.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        const placeNames = places.map((p) => p.name);

        expect(placeNames).toContain("Mount Teide");
        expect(placeNames).toContain("Puerto Colón");
        expect(placeNames).toContain("Anaga Mountains");
      }
    });

    it("should return places with varied statuses", async () => {
      const result = await repository.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        const statuses = places.map((p) => p.status);

        expect(statuses).toContain(PlaceStatus.ACTIVE);
      }
    });
  });

  describe("getById", () => {
    it("should return a place by id", async () => {
      const result = await repository.getById("teide-1");

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value.name).toBe("Mount Teide");
      }
    });

    it("should return error for non-existent id", async () => {
      const result = await repository.getById("non-existent-id");

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("not found");
      }
    });

    it("should return place with all fields", async () => {
      const result = await repository.getById("puerto-colon-1");

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const place = result.value;
        expect(place.id).toBe("puerto-colon-1");
        expect(place.name).toBe("Puerto Colón");
        expect(place.description).toBeDefined();
        expect(place.status).toBeDefined();
        expect(place.coordinates).toBeDefined();
      }
    });
  });
});
