import useSWR from "swr";
import { getUserPlaces } from "@/app/actions/places";
import type { IPlace } from "@/domain/Place";
import type { PlaceDTO } from "@/domain/types";
import type { SerializedResult } from "@/infrastructure/serialization";

/**
 * SWR Hook for fetching user's places
 * Handles loading, error, and cache invalidation
 * Consumes SerializedResult<PlaceDTO[]> from server action
 * Returns data typed as IPlace[] for component compatibility
 */
export function usePlaces() {
  const { data, error, isLoading, mutate } = useSWR<IPlace[]>("user-places", async () => {
    const result: SerializedResult<PlaceDTO[]> = await getUserPlaces();

    if (!result.success) {
      throw new Error(result.error?.message || "Failed to fetch places");
    }

    // Cast PlaceDTO[] to IPlace[] - structurally compatible for consumption
    return (result.data as IPlace[]) || [];
  });

  return {
    places: data || [],
    isLoading,
    error: error?.message || null,
    mutate, // For cache invalidation
  };
}
