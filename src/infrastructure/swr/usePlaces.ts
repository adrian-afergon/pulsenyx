import useSWR from "swr";
import { getUserPlaces } from "@/app/actions/places";
import type { IPlace } from "@/domain/Place";

/**
 * SWR Hook for fetching user's places
 * Handles loading, error, and cache invalidation
 */
export function usePlaces() {
  const { data, error, isLoading, mutate } = useSWR<IPlace[]>("user-places", async () => {
    const result = await getUserPlaces();

    if (result.isLeft()) {
      throw new Error(result.value.message || "Failed to fetch places");
    }

    return result.value;
  });

  return {
    places: data || [],
    isLoading,
    error: error?.message || null,
    mutate, // For cache invalidation
  };
}
