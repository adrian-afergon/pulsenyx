import type { IPlaceRepository } from "@/domain/ports/IPlaceRepository";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * MockPlaceRepository adapter
 * Infrastructure layer implementation with realistic Tenerife locations
 */
export class MockPlaceRepository implements IPlaceRepository {
  private places: Place[];

  constructor() {
    this.places = [
      Place.create(
        "teide-1",
        "Mount Teide",
        "Spain's highest peak at 3,718 meters. A UNESCO World Heritage Site with stunning volcanic landscapes and clear night skies perfect for stargazing.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.2722, -16.6431)
      ),
      Place.create(
        "puerto-colon-1",
        "Puerto Colón",
        "A picturesque fishing village on the southern coast of Tenerife known for its beautiful harbor, fresh seafood restaurants, and marina facilities.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.0422, -16.7544)
      ),
      Place.create(
        "anaga-1",
        "Anaga Mountains",
        "Ancient laurel forests and dramatic cliffs in the northeast part of the island. A biodiverse region with several hiking trails and coastal views.",
        PlaceStatus.ACTIVE,
        Coordinates.create(28.5506, -16.1917)
      ),
      Place.create(
        "los-cristianos-1",
        "Los Cristianos Beach",
        "Popular sandy beach on the southern coast with calm waters, beachfront restaurants, and water sports facilities.",
        PlaceStatus.WARNING,
        Coordinates.create(28.0342, -16.7331)
      ),
      Place.create(
        "masca-1",
        "Masca Village",
        "Charming village nestled in a ravine with traditional Canarian architecture, scenic mountain views, and a famous hiking trail to the beach.",
        PlaceStatus.INACTIVE,
        Coordinates.create(28.35, -16.8358)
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

  async getById(id: string): Promise<Either<Error, Place>> {
    try {
      const place = this.places.find((p) => p.id === id);
      if (!place) {
        return EitherModule.left(new Error(`Place with id ${id} not found`));
      }
      return EitherModule.right(place);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Unknown error occurred")
      );
    }
  }
}
