/**
 * Coordinates value object
 * Represents latitude and longitude with validation
 */
import type { Either } from "../infrastructure/shared/Either.js";
import { Either as EitherModule } from "../infrastructure/shared/Either.js";
import { InvalidCoordinatesError } from "./errors/ProjectError.js";

export class Coordinates {
  readonly latitude: number;
  readonly longitude: number;

  private constructor(latitude: number, longitude: number) {
    this.latitude = latitude;
    this.longitude = longitude;
  }

  static create(latitude: number, longitude: number): Either<InvalidCoordinatesError, Coordinates> {
    if (latitude < -90 || latitude > 90) {
      return EitherModule.left(new InvalidCoordinatesError("Latitude must be between -90 and 90"));
    }
    if (longitude < -180 || longitude > 180) {
      return EitherModule.left(
        new InvalidCoordinatesError("Longitude must be between -180 and 180")
      );
    }

    return EitherModule.right(new Coordinates(latitude, longitude));
  }

  equals(other: Coordinates): boolean {
    return this.latitude === other.latitude && this.longitude === other.longitude;
  }

  toDTO(): { latitude: number; longitude: number } {
    return {
      latitude: this.latitude,
      longitude: this.longitude,
    };
  }
}
