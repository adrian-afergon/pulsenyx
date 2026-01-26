import { beforeEach, describe, expect, it } from "vitest";
import { PlaceStatus } from "@/domain/PlaceStatus";
import { PlaceVisibility } from "@/domain/PlaceVisibility";
import { MockPlaceAdapter } from "@/infrastructure/adapters/MockPlaceAdapter";

describe("MockPlaceAdapter", () => {
  let adapter: MockPlaceAdapter;

  beforeEach(() => {
    adapter = new MockPlaceAdapter();
  });

  describe("getAll", () => {
    it("should return all places", async () => {
      const result = await adapter.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places.length).toBeGreaterThanOrEqual(5);
      }
    });

    it("should return places with all required fields", async () => {
      const result = await adapter.getAll();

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
      const result = await adapter.getAll();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        const placeNames = places.map((p) => p.name);

        expect(placeNames).toContain("Teide");
        expect(placeNames).toContain("Puerto Colón");
        expect(placeNames).toContain("Anaga");
      }
    });

    it("should return places with varied statuses", async () => {
      const result = await adapter.getAll();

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
      const result = await adapter.getById("teide-1");

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value.name).toBe("Teide");
      }
    });

    it("should return error for non-existent id", async () => {
      const result = await adapter.getById("non-existent-id");

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toContain("not found");
      }
    });

    it("should return place with all fields", async () => {
      const result = await adapter.getById("puerto-colon-1");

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

  describe("getPublicPlaces", () => {
    it("should return only PUBLIC places", async () => {
      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places.length).toBeGreaterThanOrEqual(5);
        places.forEach((place) => {
          expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
        });
      }
    });

    it("should exclude PRIVATE places from results", async () => {
      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        const hasPrivate = places.some((p) => p.visibility === PlaceVisibility.PRIVATE);
        expect(hasPrivate).toBe(false);
      }
    });

    it("should return places with all required fields", async () => {
      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        places.forEach((place) => {
          expect(place.id).toBeDefined();
          expect(place.name).toBeDefined();
          expect(place.description).toBeDefined();
          expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
          expect(place.coordinates).toBeDefined();
        });
      }
    });
  });
});
