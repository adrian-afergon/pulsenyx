import type { IPlaceRepository } from "@/domain/ports/IPlaceRepository";
import type { Place } from "@/domain/Place";
import type { Either } from "@/infrastructure/Either";

/**
 * PlaceService application service
 * Orchestrates use cases for place-related operations
 */
export class PlaceService {
  constructor(private repository: IPlaceRepository) {}

  async getAll(): Promise<Either<Error, Place[]>> {
    return this.repository.getAll();
  }

  async getById(id: string): Promise<Either<Error, Place>> {
    return this.repository.getById(id);
  }
}
