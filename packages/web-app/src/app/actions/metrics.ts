"use server";

import { GetPlaceMetricsUseCase } from "@/application/use-cases/GetPlaceMetricsUseCase";
import { auth } from "@/auth";
import type { PlaceMetricsDTO } from "@/domain/PlaceMetrics";
import { HttpMetricsAdapter } from "@/infrastructure/adapters/HttpMetricsAdapter";
import type { SerializedResult } from "@/infrastructure/serialization";

/**
 * Server Action to request metrics for a place
 * Validates session, calls use case, and returns serialized result
 */
export async function requestPlaceMetrics(
  placeId: string,
  latitude: number,
  longitude: number
): Promise<SerializedResult<PlaceMetricsDTO>> {
  // Validate session
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      error: {
        message: "Unauthorized: Session not found",
        name: "AuthError",
      },
    };
  }

  try {
    // Instantiate adapter and use case
    const adapter = new HttpMetricsAdapter();
    const useCase = new GetPlaceMetricsUseCase(adapter);

    // Execute use case
    const result = await useCase.execute(placeId, latitude, longitude);

    // Serialize Either result
    if (result.isRight()) {
      return {
        success: true,
        data: {
          placeId,
          csvData: result.value,
        },
      };
    } else {
      return {
        success: false,
        error: {
          message: result.value.message,
          name: result.value.name,
        },
      };
    }
  } catch (error) {
    if (error instanceof Error) {
      return {
        success: false,
        error: {
          message: error.message,
          name: error.name,
        },
      };
    }
    return {
      success: false,
      error: {
        message: "Failed to request place metrics",
        name: "UnknownError",
      },
    };
  }
}

// Export types for client code
export type { PlaceMetricsDTO } from "@/domain/PlaceMetrics";
export type { SerializedResult } from "@/infrastructure/serialization";
