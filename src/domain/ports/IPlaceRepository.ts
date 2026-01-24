import type { Either } from "@/infrastructure/Either";
import type { Place } from "../Place";

/**
 * PlaceRepository port interface
 * Defines the boundary for place data access
 */
export interface IPlaceRepository {
  getAll(): Promise<Either<Error, Place[]>>;
  getById(id: string): Promise<Either<Error, Place>>;
}
