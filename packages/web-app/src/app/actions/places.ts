"use server";

import { revalidatePath } from "next/cache";
import { CreatePlaceUseCase } from "@/application/use-cases/CreatePlaceUseCase";
import { GetPlaceByIdUseCase } from "@/application/use-cases/GetPlaceByIdUseCase";
import { auth } from "@/auth";
import type { PlaceDTO } from "@/domain/types";
import { HttpAnalyzesService } from "@/infrastructure/adapters/HttpAnalyzesService";
import { HttpMetricsAdapter } from "@/infrastructure/adapters/HttpMetricsAdapter";
import { PrismaPlaceAdapter } from "@/infrastructure/adapters/PrismaPlaceAdapter";
import type { SerializedResult } from "@/infrastructure/serialization";
import { CreatePlaceSchema } from "@/infrastructure/validation/place-schema";

/**
 * Server Action to create a new place
 * Validates session, input, and orchestrates use case
 */
export async function createPlace(
  formData: Record<string, unknown>
): Promise<SerializedResult<PlaceDTO>> {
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
    // Parse and validate input with Zod schema
    const validatedInput = CreatePlaceSchema.parse(formData);

    // Instantiate adapters and services
    const repository = new PrismaPlaceAdapter();
    const metricsRepository = new HttpMetricsAdapter();
    const analyzesService = new HttpAnalyzesService();
    const useCase = new CreatePlaceUseCase(repository, metricsRepository, analyzesService);

    // Execute use case
    const result = await useCase.execute(validatedInput, session.user.id);

    // Serialize Either result and convert Place to DTO
    if (result.isRight()) {
      revalidatePath("/dashboard");
      return {
        success: true,
        data: result.value.toDTO(),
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
        message: "Failed to create place",
        name: "UnknownError",
      },
    };
  }
}

/**
 * Server Action to fetch user's places
 * Returns only places owned by authenticated user
 */
export async function getUserPlaces(): Promise<SerializedResult<PlaceDTO[]>> {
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
    // Instantiate adapter
    const repository = new PrismaPlaceAdapter();

    // Fetch user's places
    const result = await repository.getUserPlaces(session.user.id);

    // Serialize Either result and convert Place[] to PlaceDTO[]
    if (result.isRight()) {
      return {
        success: true,
        data: result.value.map((place) => place.toDTO()),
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
        message: "Failed to fetch user places",
        name: "UnknownError",
      },
    };
  }
}

// Export types for client code
export type { PlaceDTO } from "@/domain/types";
export type { SerializedResult } from "@/infrastructure/serialization";

/**
 * Server Action to fetch a place by ID
 * Returns the place if authorized (owner OR public)
 */
export async function getPlaceById(placeId: string): Promise<SerializedResult<PlaceDTO>> {
  // Validate session (optional - userId can be undefined)
  const session = await auth();
  const userId = session?.user?.id;

  try {
    // Instantiate adapter and use case
    const repository = new PrismaPlaceAdapter();
    const useCase = new GetPlaceByIdUseCase(repository);

    // Execute use case with optional userId for authorization
    const result = await useCase.execute(placeId, userId);

    // Serialize Either result and convert Place to DTO
    if (result.isRight()) {
      return {
        success: true,
        data: result.value.toDTO(),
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
        message: "Failed to fetch place",
        name: "UnknownError",
      },
    };
  }
}
