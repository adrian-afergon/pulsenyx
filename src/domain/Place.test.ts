import { describe, it, expect } from "vitest";
import { Place } from "@/domain/Place";
import { Coordinates } from "@/domain/Coordinates";
import { PlaceStatus } from "@/domain/PlaceStatus";

describe("Place Entity", () => {
  const validCoordinates = new Coordinates(28.2722, -16.6431);

  it("should create a valid place", () => {
    const place = new Place(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates
    );

    expect(place.id).toBe("teide-1");
    expect(place.name).toBe("Mount Teide");
    expect(place.description).toBe("A beautiful mountain");
    expect(place.status).toBe(PlaceStatus.ACTIVE);
    expect(place.coordinates).toBe(validCoordinates);
  });

  it("should create using factory method", () => {
    const place = Place.create(
      "teide-1",
      "Mount Teide",
      "A beautiful mountain",
      PlaceStatus.ACTIVE,
      validCoordinates
    );

    expect(place.id).toBe("teide-1");
    expect(place.name).toBe("Mount Teide");
  });

  it("should reject empty id", () => {
    expect(() => {
      new Place("", "Mount Teide", "A beautiful mountain", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place id cannot be empty");
  });

  it("should reject whitespace-only id", () => {
    expect(() => {
      new Place("   ", "Mount Teide", "A beautiful mountain", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place id cannot be empty");
  });

  it("should reject empty name", () => {
    expect(() => {
      new Place("teide-1", "", "A beautiful mountain", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place name cannot be empty");
  });

  it("should reject whitespace-only name", () => {
    expect(() => {
      new Place("teide-1", "   ", "A beautiful mountain", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place name cannot be empty");
  });

  it("should reject empty description", () => {
    expect(() => {
      new Place("teide-1", "Mount Teide", "", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place description cannot be empty");
  });

  it("should reject whitespace-only description", () => {
    expect(() => {
      new Place("teide-1", "Mount Teide", "   ", PlaceStatus.ACTIVE, validCoordinates);
    }).toThrow("Place description cannot be empty");
  });

  it("should support all place statuses", () => {
    const active = Place.create(
      "p1",
      "Place 1",
      "Description",
      PlaceStatus.ACTIVE,
      validCoordinates
    );
    const inactive = Place.create(
      "p2",
      "Place 2",
      "Description",
      PlaceStatus.INACTIVE,
      validCoordinates
    );
    const warning = Place.create(
      "p3",
      "Place 3",
      "Description",
      PlaceStatus.WARNING,
      validCoordinates
    );

    expect(active.status).toBe(PlaceStatus.ACTIVE);
    expect(inactive.status).toBe(PlaceStatus.INACTIVE);
    expect(warning.status).toBe(PlaceStatus.WARNING);
  });
});
