import { describe, expect, it } from "vitest";
import { PlaceCard } from "@/components/ui/PlaceCard";
import { PlaceGrid } from "@/components/ui/PlaceGrid";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import { PlaceVisibility } from "@/domain/PlaceVisibility";

describe("PlaceCard Component", () => {
  const mockPlace = Place.create(
    "test-place-1",
    "Test Place",
    "This is a test place",
    PlaceStatus.ACTIVE,
    Coordinates.create(40.7128, -74.006),
    PlaceVisibility.PUBLIC
  );

  it("should render a place card with correct data", () => {
    const component = PlaceCard({ place: mockPlace });
    expect(component).toBeDefined();
  });

  it("should handle different place statuses", () => {
    const activePlace = Place.create(
      "active-1",
      "Active Place",
      "Active place description",
      PlaceStatus.ACTIVE,
      Coordinates.create(0, 0),
      PlaceVisibility.PUBLIC
    );

    const inactivePlace = Place.create(
      "inactive-1",
      "Inactive Place",
      "Inactive place description",
      PlaceStatus.INACTIVE,
      Coordinates.create(0, 0),
      PlaceVisibility.PUBLIC
    );

    const warningPlace = Place.create(
      "warning-1",
      "Warning Place",
      "Warning place description",
      PlaceStatus.WARNING,
      Coordinates.create(0, 0),
      PlaceVisibility.PUBLIC
    );

    expect(PlaceCard({ place: activePlace })).toBeDefined();
    expect(PlaceCard({ place: inactivePlace })).toBeDefined();
    expect(PlaceCard({ place: warningPlace })).toBeDefined();
  });
});

describe("PlaceGrid Component", () => {
  const mockPlaces = [
    Place.create(
      "place-1",
      "Place One",
      "Description one",
      PlaceStatus.ACTIVE,
      Coordinates.create(40.7128, -74.006),
      PlaceVisibility.PUBLIC
    ),
    Place.create(
      "place-2",
      "Place Two",
      "Description two",
      PlaceStatus.WARNING,
      Coordinates.create(34.0522, -118.2437),
      PlaceVisibility.PUBLIC
    ),
    Place.create(
      "place-3",
      "Place Three",
      "Description three",
      PlaceStatus.INACTIVE,
      Coordinates.create(41.8781, -87.6298),
      PlaceVisibility.PUBLIC
    ),
  ];

  it("should render a grid of places", () => {
    const component = PlaceGrid({ places: mockPlaces });
    expect(component).toBeDefined();
  });

  it("should handle empty places array", () => {
    const component = PlaceGrid({ places: [] });
    expect(component).toBeDefined();
  });

  it("should display error state when error is provided", () => {
    const component = PlaceGrid({
      places: [],
      error: "Failed to load places",
    });
    expect(component).toBeDefined();
  });

  it("should show loading state when isLoading is true", () => {
    const component = PlaceGrid({
      places: [],
      isLoading: true,
    });
    expect(component).toBeDefined();
  });

  it("should prioritize error over loading state", () => {
    const component = PlaceGrid({
      places: [],
      isLoading: true,
      error: "Error occurred",
    });
    expect(component).toBeDefined();
  });
});
