import type { PlaceError } from "../../domain/errors/PlaceError";
import { PlaceNotFoundError } from "../../domain/errors/PlaceError";
import type { Place } from "../../domain/Place";
import type { PlaceRepository } from "../../domain/ports/PlaceRepository";
import type { Either } from "../../infrastructure/Either";
import { Either as EitherModule } from "../../infrastructure/Either";

/**
 * GetPlaceByIdUseCase
 * Application layer orchestration for retrieving a place by ID
 * Validates placeId format and calls the repository with optional userId for authorization
 */
export class GetPlaceByIdUseCase {
  constructor(private repository: PlaceRepository) {}

  async execute(placeId: string, userId?: string): Promise<Either<PlaceError, Place>> {
    try {
      // Validate placeId format
      if (!this.isValidPlaceId(placeId)) {
        return EitherModule.left(new PlaceNotFoundError(`Invalid place ID format: ${placeId}`));
      }

      // Call repository to get place with optional userId for authorization
      const result = await this.repository.getById(placeId, userId);

      return result;
    } catch (error) {
      return EitherModule.left(
        error instanceof Error
          ? new PlaceNotFoundError(error.message)
          : new PlaceNotFoundError("Unknown error occurred")
      );
    }
  }

  /**
   * Validates that placeId is a non-empty string
   * Can be extended with more specific validation rules
   */
  private isValidPlaceId(placeId: string): boolean {
    return typeof placeId === "string" && placeId.trim().length > 0;
  }
}
