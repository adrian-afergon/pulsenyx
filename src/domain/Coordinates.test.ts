import { describe, it, expect } from "vitest";
import { Coordinates } from "@/domain/Coordinates";

describe("Coordinates Value Object", () => {
  it("should create valid coordinates", () => {
    const coords = new Coordinates(28.2722, -16.6431);

    expect(coords.latitude).toBe(28.2722);
    expect(coords.longitude).toBe(-16.6431);
  });

  it("should create using factory method", () => {
    const coords = Coordinates.create(28.2722, -16.6431);

    expect(coords.latitude).toBe(28.2722);
    expect(coords.longitude).toBe(-16.6431);
  });

  it("should reject invalid latitude above 90", () => {
    expect(() => new Coordinates(91, 0)).toThrow("Latitude must be between -90 and 90");
  });

  it("should reject invalid latitude below -90", () => {
    expect(() => new Coordinates(-91, 0)).toThrow("Latitude must be between -90 and 90");
  });

  it("should reject invalid longitude above 180", () => {
    expect(() => new Coordinates(0, 181)).toThrow("Longitude must be between -180 and 180");
  });

  it("should reject invalid longitude below -180", () => {
    expect(() => new Coordinates(0, -181)).toThrow("Longitude must be between -180 and 180");
  });

  it("should check equality", () => {
    const coords1 = new Coordinates(28.2722, -16.6431);
    const coords2 = new Coordinates(28.2722, -16.6431);
    const coords3 = new Coordinates(28.0, -16.0);

    expect(coords1.equals(coords2)).toBe(true);
    expect(coords1.equals(coords3)).toBe(false);
  });

  it("should accept edge case coordinates", () => {
    const north = new Coordinates(90, 0);
    const south = new Coordinates(-90, 0);
    const east = new Coordinates(0, 180);
    const west = new Coordinates(0, -180);

    expect(north.latitude).toBe(90);
    expect(south.latitude).toBe(-90);
    expect(east.longitude).toBe(180);
    expect(west.longitude).toBe(-180);
  });
});
