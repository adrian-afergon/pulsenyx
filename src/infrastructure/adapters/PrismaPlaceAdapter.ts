import { Coordinates } from "@/domain/Coordinates";
import { Place } from "@/domain/Place";
import type { PlaceStatus } from "@/domain/PlaceStatus";
import type { PlaceVisibility } from "@/domain/PlaceVisibility";
import type { PlaceRepository } from "@/domain/ports/PlaceRepository";
import { prisma } from "@/infrastructure/db";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * PrismaPlaceAdapter
 * Infrastructure layer adapter for Place entity using Prisma ORM
 */
export class PrismaPlaceAdapter implements PlaceRepository {
  async getAll(): Promise<Either<Error, Place[]>> {
    try {
      const places = await prisma.place.findMany();

      const domainPlaces = places.map((place) =>
        Place.create(
          place.id,
          place.name,
          place.description,
          place.status as PlaceStatus,
          Coordinates.create(place.latitude, place.longitude),
          place.visibility as PlaceVisibility,
          place.metricsData
        )
      );

      return EitherModule.right(domainPlaces);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Unknown error occurred")
      );
    }
  }

  async getById(id: string): Promise<Either<Error, Place>> {
    try {
      const place = await prisma.place.findUnique({
        where: { id },
      });

      if (!place) {
        return EitherModule.left(new Error(`Place with id ${id} not found`));
      }

      const domainPlace = Place.create(
        place.id,
        place.name,
        place.description,
        place.status as PlaceStatus,
        Coordinates.create(place.latitude, place.longitude),
        place.visibility as PlaceVisibility,
        place.metricsData
      );

      return EitherModule.right(domainPlace);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Unknown error occurred")
      );
    }
  }

  async save(place: Place, ownerId: string): Promise<Either<Error, void>> {
    try {
      await prisma.place.upsert({
        where: { id: place.id },
        update: {
          name: place.name,
          description: place.description,
          status: place.status,
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
          visibility: place.visibility,
          metricsData: place.metricsData,
        },
        create: {
          id: place.id,
          name: place.name,
          description: place.description,
          status: place.status,
          latitude: place.coordinates.latitude,
          longitude: place.coordinates.longitude,
          visibility: place.visibility,
          metricsData: place.metricsData,
          ownerId: ownerId,
        },
      });

      return EitherModule.right(undefined);
    } catch (error) {
      return EitherModule.left(error instanceof Error ? error : new Error("Failed to save place"));
    }
  }

  async getUserPlaces(userId: string): Promise<Either<Error, Place[]>> {
    try {
      const places = await prisma.place.findMany({
        where: { ownerId: userId },
      });

      const domainPlaces = places.map((place) =>
        Place.create(
          place.id,
          place.name,
          place.description,
          place.status as PlaceStatus,
          Coordinates.create(place.latitude, place.longitude),
          place.visibility as PlaceVisibility,
          place.metricsData
        )
      );

      return EitherModule.right(domainPlaces);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to fetch user places")
      );
    }
  }

  async getPublicPlaces(): Promise<Either<Error, Place[]>> {
    try {
      const places = await prisma.place.findMany({
        where: { visibility: "PUBLIC" },
      });

      const domainPlaces = places.map((place) =>
        Place.create(
          place.id,
          place.name,
          place.description,
          place.status as PlaceStatus,
          Coordinates.create(place.latitude, place.longitude),
          place.visibility as PlaceVisibility,
          place.metricsData
        )
      );

      return EitherModule.right(domainPlaces);
    } catch (error) {
      return EitherModule.left(
        error instanceof Error ? error : new Error("Failed to fetch public places")
      );
    }
  }
}
