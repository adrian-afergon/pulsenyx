import { Coordinates } from "@/domain/Coordinates";
import { PlaceNotFoundError, UnauthorizedAccessError } from "@/domain/errors/PlaceError";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import { PlaceVisibility } from "@/domain/PlaceVisibility";
import type { PlaceRepository } from "@/domain/ports/PlaceRepository";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * MockPlaceRepository adapter
 * Infrastructure layer implementation with realistic Tenerife locations
 */
export class MockPlaceAdapter implements PlaceRepository {
  private places: Place[];
  private placesWithOwner: Map<string, { place: Place; ownerId: string }> = new Map();

  constructor() {
    this.places = [
      Place.create(
        "teide-1",
        "Teide",
        "Spain's highest peak at 3,718 meters. A UNESCO World Heritage Site with stunning volcanic landscapes and clear night skies perfect for stargazing.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.2722, -16.6431),
        PlaceVisibility.PUBLIC
      ),
      Place.create(
        "puerto-colon-1",
        "Puerto Colón",
        "A picturesque fishing village on the southern coast of Tenerife known for its beautiful harbor, fresh seafood restaurants, and marina facilities.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.0422, -16.7544),
        PlaceVisibility.PUBLIC
      ),
      Place.create(
        "anaga-1",
        "Anaga",
        "Ancient laurel forests and dramatic cliffs in the northeast part of the island. A biodiverse region with several hiking trails and coastal views.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.5506, -16.1917),
        PlaceVisibility.PUBLIC
      ),
      Place.create(
        "los-cristianos-1",
        "Los Cristianos",
        "Popular sandy beach on the southern coast with calm waters, beachfront restaurants, and water sports facilities.",
        PlaceStatus.WARNING,
        Coordinates.create(28.0342, -16.7331),
        PlaceVisibility.PUBLIC
      ),
      Place.create(
        "masca-1",
        "Masca",
        "Charming village nestled in a ravine with traditional Canarian architecture, scenic mountain views, and a famous hiking trail to the beach.",
        PlaceStatus.INACTIVE,
        Coordinates.create(28.35, -16.8358),
        PlaceVisibility.PUBLIC
      ),
    ];
  }

  async getAll(): Promise<Either<Error, Place[]>> {
    try {
      return EitherModule.right(this.places);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Unknown error occurred")
      );
    }
  }

  async getById(
    id: string,
    userId?: string
  ): Promise<Either<PlaceNotFoundError | UnauthorizedAccessError, Place>> {
    try {
      // First check if place exists in public places
      const place = this.places.find((p) => p.id === id);

      if (!place) {
        // Check if place exists in user places
        const userPlace = Array.from(this.placesWithOwner.values()).find(
          (item) => item.place.id === id
        );
        if (!userPlace) {
          return EitherModule.left(new PlaceNotFoundError(`Place with id ${id} not found`));
        }

        // Authorization logic: allow if owner OR public
        if (
          userId &&
          userPlace.ownerId !== userId &&
          userPlace.place.visibility !== PlaceVisibility.PUBLIC
        ) {
          return EitherModule.left(
            new UnauthorizedAccessError(`Unauthorized access to place ${id}`)
          );
        }

        // If no userId provided, only allow if place is public
        if (!userId && userPlace.place.visibility !== PlaceVisibility.PUBLIC) {
          return EitherModule.left(
            new UnauthorizedAccessError(`Unauthorized access to place ${id}`)
          );
        }

        return EitherModule.right(userPlace.place);
      }

      // Authorization logic for public places (always allowed)
      return EitherModule.right(place);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error
          ? new PlaceNotFoundError(error.message)
          : new PlaceNotFoundError("Unknown error occurred")
      );
    }
  }

  async save(place: Place, ownerId: string): Promise<Either<Error, void>> {
    try {
      this.placesWithOwner.set(place.id, { place, ownerId });
      return EitherModule.right(undefined);
    } catch (error) {
      return EitherModule.left(error instanceof Error ? error : new Error("Failed to save place"));
    }
  }

  async getUserPlaces(userId: string): Promise<Either<Error, Place[]>> {
    try {
      const userPlaces = Array.from(this.placesWithOwner.values())
        .filter((item) => item.ownerId === userId)
        .map((item) => item.place);
      return EitherModule.right(userPlaces);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to fetch user places")
      );
    }
  }

  async getPublicPlaces(): Promise<Either<Error, Place[]>> {
    try {
      const publicPlaces = this.places.filter(
        (place) => place.visibility === PlaceVisibility.PUBLIC
      );
      return EitherModule.right(publicPlaces);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to fetch public places")
      );
    }
  }
}
