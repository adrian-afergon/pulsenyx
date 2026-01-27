import { describe, expect, it } from "vitest";
import { PlaceNotFoundError } from "../../domain/errors/PlaceError";
import { MockPlaceAdapter } from "../../infrastructure/adapters/MockPlaceAdapter";
import { GetPlaceByIdUseCase } from "./GetPlaceByIdUseCase";

describe("GetPlaceByIdUseCase", () => {
  const mockRepository = new MockPlaceAdapter();
  const useCase = new GetPlaceByIdUseCase(mockRepository);

  it("should return a place when found and public", async () => {
    const result = await useCase.execute("teide-1");

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.id).toBe("teide-1");
      expect(result.value.name).toBe("Teide");
    }
  });

  it("should return a place when userId is provided and matches owner OR place is public", async () => {
    const result = await useCase.execute("teide-1", "user-123");

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.id).toBe("teide-1");
    }
  });

  it("should return PlaceNotFoundError when place does not exist", async () => {
    const result = await useCase.execute("non-existent-id");

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PlaceNotFoundError);
    }
  });

  it("should return PlaceNotFoundError for invalid place ID format", async () => {
    const result = await useCase.execute("");

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PlaceNotFoundError);
    }
  });

  it("should return PlaceNotFoundError for whitespace-only place ID", async () => {
    const result = await useCase.execute("   ");

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(PlaceNotFoundError);
    }
  });
});
