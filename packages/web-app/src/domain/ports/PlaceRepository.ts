import type { Either } from "@/infrastructure/Either";
import type { PlaceError } from "../errors/PlaceError";
import type { Place } from "../Place";

/**
 * PlaceRepository port interface
 * Defines the boundary for place data access
 */
export interface PlaceRepository {
  getAll(): Promise<Either<Error, Place[]>>;
  getById(id: string, userId?: string): Promise<Either<PlaceError, Place>>;
  save(place: Place, ownerId: string): Promise<Either<Error, void>>;
  getUserPlaces(userId: string): Promise<Either<Error, Place[]>>;
  getPublicPlaces(): Promise<Either<Error, Place[]>>;
}
