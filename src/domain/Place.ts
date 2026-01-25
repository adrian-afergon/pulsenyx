import type { Coordinates } from "./Coordinates";
import type { PlaceStatus } from "./PlaceStatus";
import type { PlaceVisibility } from "./PlaceVisibility";
import type { PlaceDTO } from "./types";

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
  visibility: PlaceVisibility;
}

export class Place implements IPlace {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly status: PlaceStatus;
  readonly coordinates: Coordinates;
  readonly visibility: PlaceVisibility;

  constructor(
    id: string,
    name: string,
    description: string,
    status: PlaceStatus,
    coordinates: Coordinates,
    visibility: PlaceVisibility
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
    this.visibility = visibility;
  }

  static create(
    id: string,
    name: string,
    description: string,
    status: PlaceStatus,
    coordinates: Coordinates,
    visibility: PlaceVisibility
  ): Place {
    return new Place(id, name, description, status, coordinates, visibility);
  }

  toDTO(): PlaceDTO {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      status: this.status,
      visibility: this.visibility,
      coordinates: this.coordinates.toDTO(),
    };
  }
}
