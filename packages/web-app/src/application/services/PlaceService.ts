import type { Place } from "../../domain/Place";
import type { PlaceRepository } from "../../domain/ports/PlaceRepository";
import type { Either } from "../../infrastructure/Either";

/**
 * PlaceService application service
 * Orchestrates use cases for place-related operations
 */
export class PlaceService {
  constructor(private repository: PlaceRepository) {}

  async getAll(): Promise<Either<Error, Place[]>> {
    return this.repository.getAll();
  }

  async getById(id: string): Promise<Either<Error, Place>> {
    return this.repository.getById(id);
  }

  async getPublicPlaces(): Promise<Either<Error, Place[]>> {
    return this.repository.getPublicPlaces();
  }
}
