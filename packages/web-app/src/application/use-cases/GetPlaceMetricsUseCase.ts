import type { MetricsError } from "../../domain/errors/MetricsError";
import { InvalidPlaceId } from "../../domain/errors/MetricsError";
import type { MetricsRepository } from "../../domain/ports/MetricsRepository";
import type { Either } from "../../infrastructure/Either";
import { Either as EitherModule } from "../../infrastructure/Either";

/**
 * GetPlaceMetricsUseCase
 * Application layer orchestration for requesting metrics for a place
 * Validates placeId format and calls the metrics repository
 */
export class GetPlaceMetricsUseCase {
  constructor(private repository: MetricsRepository) {}

  async execute(placeId: string, latitude: number, longitude: number): Promise<Either<MetricsError, string>> {
    try {
      // Validate placeId format
      if (!this.isValidPlaceId(placeId)) {
        return EitherModule.left(new InvalidPlaceId(`Invalid place ID format: ${placeId}`));
      }

      // Call repository to get metrics
      const result = await this.repository.getMetricsForPlace(placeId, latitude, longitude);

      if (result.isLeft()) {
        // The repository returns generic Error, but we know it should be MetricsError
        const error = result.value;
        return EitherModule.left(error as any as MetricsError);
      }

      return EitherModule.right(result.value);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error
          ? (error as any as MetricsError)
          : new InvalidPlaceId("Unknown error occurred")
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
