import { describe, expect, it } from "vitest";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import { PlaceVisibility } from "@/domain/PlaceVisibility";

describe("Place Entity", () => {
  const validCoordinates = new Coordinates(28.2722, -16.6431);

  it("should create a valid place", () => {
    const place = new Place(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    expect(place.id).toBe("teide-1");
    expect(place.name).toBe("Mount Teide");
    expect(place.description).toBe("A beautiful mountain");
    expect(place.status).toBe(PlaceStatus.ACTIVE);
    expect(place.coordinates).toBe(validCoordinates);
    expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
  });

  it("should create using factory method", () => {
    const place = Place.create(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    expect(place.id).toBe("teide-1");
    expect(place.name).toBe("Mount Teide");
    expect(place.visibility).toBe(PlaceVisibility.PUBLIC);
  });

  it("should reject empty id", () => {
    expect(() => {
      new Place(
        "",
        "Mount Teide",
        "A beautiful mountain",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place id cannot be empty");
  });

  it("should reject whitespace-only id", () => {
    expect(() => {
      new Place(
        "   ",
        "Mount Teide",
        "A beautiful mountain",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place id cannot be empty");
  });

  it("should reject empty name", () => {
    expect(() => {
      new Place(
        "teide-1",
        "",
        "A beautiful mountain",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place name cannot be empty");
  });

  it("should reject whitespace-only name", () => {
    expect(() => {
      new Place(
        "teide-1",
        "   ",
        "A beautiful mountain",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place name cannot be empty");
  });

  it("should reject empty description", () => {
    expect(() => {
      new Place(
        "teide-1",
        "Mount Teide",
        "",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place description cannot be empty");
  });

  it("should reject whitespace-only description", () => {
    expect(() => {
      new Place(
        "teide-1",
        "Mount Teide",
        "   ",
        PlaceStatus.ACTIVE,
        validCoordinates,
        PlaceVisibility.PUBLIC
      );
    }).toThrow("Place description cannot be empty");
  });

  it("should support all place statuses", () => {
    const active = Place.create(
      "p1",
      "Place 1",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );
    const inactive = Place.create(
      "p2",
      "Place 2",
      "Description",
      PlaceStatus.INACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );
    const warning = Place.create(
      "p3",
      "Place 3",
      "Description",
      PlaceStatus.WARNING,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    expect(active.status).toBe(PlaceStatus.ACTIVE);
    expect(inactive.status).toBe(PlaceStatus.INACTIVE);
    expect(warning.status).toBe(PlaceStatus.WARNING);
  });

  it("should support all visibility types", () => {
    const publicPlace = Place.create(
      "p1",
      "Place 1",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );
    const privatePlace = Place.create(
      "p2",
      "Place 2",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PRIVATE
    );

    expect(publicPlace.visibility).toBe(PlaceVisibility.PUBLIC);
    expect(privatePlace.visibility).toBe(PlaceVisibility.PRIVATE);
  });
});

describe("Place toDTO", () => {
  const validCoordinates = new Coordinates(28.2722, -16.6431);

  it("should convert to DTO with all properties", () => {
    const place = new Place(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    const dto = place.toDTO();

    expect(dto).toEqual({
      id: "teide-1",
      name: "Mount Teide",
      description: "A beautiful mountain",
      status: "active",
      visibility: "PUBLIC",
      coordinates: {
        latitude: 28.2722,
        longitude: -16.6431,
      },
      metricsData: null,
    });
  });

  it("should return plain object (not Place instance)", () => {
    const place = Place.create(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    const dto = place.toDTO();

    expect(dto).not.toBeInstanceOf(Place);
    expect(Object.getPrototypeOf(dto)).toEqual(Object.prototype);
  });

  it("should return nested coordinates as plain object", () => {
    const place = Place.create(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    const dto = place.toDTO();

    expect(dto.coordinates).not.toBeInstanceOf(Coordinates);
    expect(Object.getPrototypeOf(dto.coordinates)).toEqual(Object.prototype);
  });

  it("should be serializable to JSON", () => {
    const place = Place.create(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    );

    const dto = place.toDTO();
    const json = JSON.stringify(dto);

    expect(json).toContain('"id":"teide-1"');
    expect(json).toContain('"name":"Mount Teide"');
    expect(json).toContain('"status":"active"');
    expect(json).toContain('"visibility":"PUBLIC"');
    expect(json).toContain('"latitude":28.2722');
    expect(json).toContain('"longitude":-16.6431');
  });

  it("should support all place statuses in DTO", () => {
    const active = Place.create(
      "p1",
      "Place 1",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    ).toDTO();

    const inactive = Place.create(
      "p2",
      "Place 2",
      "Description",
      PlaceStatus.INACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    ).toDTO();

    const warning = Place.create(
      "p3",
      "Place 3",
      "Description",
      PlaceStatus.WARNING,
      validCoordinates,
      PlaceVisibility.PUBLIC
    ).toDTO();

    expect(active.status).toBe("active");
    expect(inactive.status).toBe("inactive");
    expect(warning.status).toBe("warning");
  });

  it("should support all visibility types in DTO", () => {
    const publicDto = Place.create(
      "p1",
      "Place 1",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PUBLIC
    ).toDTO();

    const privateDto = Place.create(
      "p2",
      "Place 2",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates,
      PlaceVisibility.PRIVATE
    ).toDTO();

    expect(publicDto.visibility).toBe("PUBLIC");
    expect(privateDto.visibility).toBe("PRIVATE");
  });
});
