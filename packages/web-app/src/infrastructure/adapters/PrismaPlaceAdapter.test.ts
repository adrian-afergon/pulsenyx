import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { PrismaPlaceAdapter } from "@/infrastructure/adapters/PrismaPlaceAdapter";
import { PlaceVisibility } from "@/domain/PlaceVisibility";
import { prisma } from "@/infrastructure/db";

vi.mock("@/infrastructure/db", () => ({
  prisma: {
    place: {
      findMany: vi.fn(),
    },
  },
}));

describe("PrismaPlaceAdapter", () => {
  let adapter: PrismaPlaceAdapter;

  beforeEach(() => {
    adapter = new PrismaPlaceAdapter();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe("getPublicPlaces", () => {
    it("should return only PUBLIC places", async () => {
      const mockPlaces = [
        {
          id: "place-1",
          name: "Public Place",
          description: "A public place",
          status: "ACTIVE",
          latitude: 28.2722,
          longitude: -16.6431,
          visibility: "PUBLIC",
          ownerId: "user-1",
        },
        {
          id: "place-2",
          name: "Another Public Place",
          description: "Another public place",
          status: "ACTIVE",
          latitude: 28.0422,
          longitude: -16.7544,
          visibility: "PUBLIC",
          ownerId: "user-2",
        },
      ];

      vi.mocked(prisma.place.findMany).mockResolvedValue(mockPlaces);

      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places).toHaveLength(2);
        expect(places.every((p) => p.visibility === PlaceVisibility.PUBLIC)).toBe(
          true
        );
        expect(places[0].name).toBe("Public Place");
        expect(places[1].name).toBe("Another Public Place");
      }
    });

    it("should exclude PRIVATE places", async () => {
      const mockPlaces = [
        {
          id: "place-1",
          name: "Public Place",
          description: "A public place",
          status: "ACTIVE",
          latitude: 28.2722,
          longitude: -16.6431,
          visibility: "PUBLIC",
          ownerId: "user-1",
        },
      ];

      vi.mocked(prisma.place.findMany).mockResolvedValue(mockPlaces);

      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        expect(places).toHaveLength(1);
        expect(places[0].visibility).toBe(PlaceVisibility.PUBLIC);
        expect(
          places.some((p) => p.visibility === PlaceVisibility.PRIVATE)
        ).toBe(false);
      }

      // Verify the Prisma query was called with visibility filter
      expect(vi.mocked(prisma.place.findMany)).toHaveBeenCalledWith({
        where: { visibility: "PUBLIC" },
      });
    });

    it("should return empty array when no public places exist", async () => {
      vi.mocked(prisma.place.findMany).mockResolvedValue([]);

      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        expect(result.value).toEqual([]);
      }
    });

    it("should return error when database query fails", async () => {
      const error = new Error("Database connection failed");
      vi.mocked(prisma.place.findMany).mockRejectedValue(error);

      const result = await adapter.getPublicPlaces();

      expect(result.isLeft()).toBe(true);
      if (result.isLeft()) {
        expect(result.value.message).toBe("Database connection failed");
      }
    });

    it("should map database records to domain Place entities", async () => {
      const mockPlaces = [
        {
          id: "teide-1",
          name: "Teide",
          description: "Spain's highest peak",
          status: "ACTIVE",
          latitude: 28.2722,
          longitude: -16.6431,
          visibility: "PUBLIC",
          ownerId: "user-1",
        },
      ];

      vi.mocked(prisma.place.findMany).mockResolvedValue(mockPlaces);

      const result = await adapter.getPublicPlaces();

      expect(result.isRight()).toBe(true);
      if (result.isRight()) {
        const places = result.value;
        const place = places[0];
        expect(place.id).toBe("teide-1");
        expect(place.name).toBe("Teide");
        expect(place.description).toBe("Spain's highest peak");
        expect(place.status).toBe("ACTIVE");
        expect(place.coordinates.latitude).toBe(28.2722);
        expect(place.coordinates.longitude).toBe(-16.6431);
        expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
      }
    });
  });
});
