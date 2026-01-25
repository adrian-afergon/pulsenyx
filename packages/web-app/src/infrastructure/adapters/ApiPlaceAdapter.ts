import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";

/**
 * API Integration adapter
 * Handles fetching places from the API route
 * Returns Either type for functional error handling
 */

interface PlaceDTO {
  id: string;
  name: string;
  description: string;
  status: "ACTIVE" | "INACTIVE" | "WARNING";
  visibility: "PUBLIC" | "PRIVATE";
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

interface PlaceApiResponse {
  data: PlaceDTO[];
  count: number;
}

export async function getPlacesFromApi(): Promise<Either<Error, PlaceDTO[]>> {
  try {
    const response = await fetch("http://localhost:3000/api/places", {
      cache: "no-store",
    });

    if (!response.ok) {
      return EitherModule.left(new Error(`API error: ${response.status} ${response.statusText}`));
    }

    const data: PlaceApiResponse = await response.json();
    return EitherModule.right(data.data);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return EitherModule.left(new Error(`Failed to fetch places: ${errorMessage}`));
  }
}
