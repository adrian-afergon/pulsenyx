import cuid from "cuid";
import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import { PlaceStatus } from "@/domain/PlaceStatus";
import type { PlaceVisibility } from "@/domain/PlaceVisibility";
import type { MetricsRepository } from "@/domain/ports/MetricsRepository";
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
  constructor(
    private repository: PlaceRepository,
    private metricsRepository: MetricsRepository
  ) {}

  async execute(input: CreatePlaceInput, userId: string): Promise<Either<Error, Place>> {
    try {
      // Validate coordinates using Coordinates domain object
      const coordinates = Coordinates.create(input.latitude, input.longitude);

      // Generate unique ID
      const id = cuid();

      // Create Place entity with OBTAINING_METRICS status
      let place = Place.create(
        id,
        input.name,
        input.description,
        PlaceStatus.OBTAINING_METRICS,
        coordinates,
        input.visibility
      );

      // Save to repository with initial status
      const saveResult = await this.repository.save(place, userId);

      if (saveResult.isLeft()) {
        return EitherModule.left(saveResult.value);
      }

      // Fetch metrics for the place
      const metricsResult = await this.metricsRepository.getMetricsForPlace(id);

      if (metricsResult.isLeft()) {
        return EitherModule.left(metricsResult.value);
      }

      // Create updated place with ACTIVE status and metrics data
      const metricsData = metricsResult.value;
      place = Place.create(
        id,
        input.name,
        input.description,
        PlaceStatus.ACTIVE,
        coordinates,
        input.visibility,
        metricsData
      );

      // Save updated place with metrics
      const updateResult = await this.repository.save(place, userId);

      if (updateResult.isLeft()) {
        return EitherModule.left(updateResult.value);
      }

      return EitherModule.right(place);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to create place")
      );
    }
  }
}
