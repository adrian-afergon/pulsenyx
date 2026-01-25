import cuid from "cuid";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import type { PlaceVisibility } from "@/domain/PlaceVisibility";
import type { PlaceRepository } from "@/domain/ports/PlaceRepository";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * Input for creating a place
 */
export interface CreatePlaceInput {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  visibility: PlaceVisibility;
}

/**
 * CreatePlaceUseCase
 * Application layer orchestration for creating a new place
 */
export class CreatePlaceUseCase {
  constructor(private repository: PlaceRepository) {}

  async execute(input: CreatePlaceInput, userId: string): Promise<Either<Error, Place>> {
    try {
      // Validate coordinates using Coordinates domain object
      const coordinates = Coordinates.create(input.latitude, input.longitude);

      // Generate unique ID
      const id = cuid();

      // Create Place entity
      const place = Place.create(
        id,
        input.name,
        input.description,
        PlaceStatus.ACTIVE,
        coordinates,
        input.visibility
      );

      // Save to repository
      const saveResult = await this.repository.save(place, userId);

      if (saveResult.isLeft()) {
        return EitherModule.left(saveResult.value);
      }

      return EitherModule.right(place);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to create place")
      );
    }
  }
}
