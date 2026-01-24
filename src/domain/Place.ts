import type { Coordinates } from "./Coordinates";
import type { PlaceStatus } from "./PlaceStatus";

/**
 * Place entity
 * Core domain model representing a physical location
 */
export interface IPlace {
  id: string;
  name: string;
  description: string;
  status: PlaceStatus;
  coordinates: Coordinates;
}

export class Place implements IPlace {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly status: PlaceStatus;
  readonly coordinates: Coordinates;

  constructor(
    id: string,
    name: string,
    description: string,
    status: PlaceStatus,
    coordinates: Coordinates
  ) {
    if (!id || id.trim().length === 0) {
      throw new Error("Place id cannot be empty");
    }
    if (!name || name.trim().length === 0) {
      throw new Error("Place name cannot be empty");
    }
    if (!description || description.trim().length === 0) {
      throw new Error("Place description cannot be empty");
    }

    this.id = id;
    this.name = name;
    this.description = description;
    this.status = status;
    this.coordinates = coordinates;
  }

  static create(
    id: string,
    name: string,
    description: string,
    status: PlaceStatus,
    coordinates: Coordinates
  ): Place {
    return new Place(id, name, description, status, coordinates);
  }
}
