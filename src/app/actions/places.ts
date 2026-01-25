"use server";

import { CreatePlaceUseCase } from "@/application/use-cases/CreatePlaceUseCase";
import { auth } from "@/auth";
import type { Place } from "@/domain/Place";
import { PrismaPlaceAdapter } from "@/infrastructure/adapters/PrismaPlaceAdapter";
import type { Either } from "@/infrastructure/Either";
import { Either as EitherModule } from "@/infrastructure/Either";
import { CreatePlaceSchema } from "@/infrastructure/validation/place-schema";

/**
 * Server Action to create a new place
 * Validates session, input, and orchestrates use case
 */
export async function createPlace(
  formData: Record<string, unknown>
): Promise<Either<Error, Place>> {
  // Validate session
  const session = await auth();
  if (!session?.user?.id) {
    return EitherModule.left(new Error("Unauthorized: Session not found"));
  }

  try {
    // Parse and validate input with Zod schema
    const validatedInput = CreatePlaceSchema.parse(formData);

    // Instantiate adapter and use case
    const repository = new PrismaPlaceAdapter();
    const useCase = new CreatePlaceUseCase(repository);

    // Execute use case
    const result = await useCase.execute(validatedInput, session.user.id);

    return result;
  } catch (error) {
    if (error instanceof Error) {
      return EitherModule.left(error);
    }
    return EitherModule.left(new Error("Failed to create place"));
  }
}

/**
 * Server Action to fetch user's places
 * Returns only places owned by authenticated user
 */
export async function getUserPlaces(): Promise<Either<Error, Place[]>> {
  // Validate session
  const session = await auth();
  if (!session?.user?.id) {
    return EitherModule.left(new Error("Unauthorized: Session not found"));
  }

  try {
    // Instantiate adapter
    const repository = new PrismaPlaceAdapter();

    // Fetch user's places
    const result = await repository.getUserPlaces(session.user.id);

    return result;
  } catch (error) {
    if (error instanceof Error) {
      return EitherModule.left(error);
    }
    return EitherModule.left(new Error("Failed to fetch user places"));
  }
}
