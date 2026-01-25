# Fix Serialization - Frontend Plan

## Summary
> Adapt frontend SWR hooks and React components to consume new 
> `SerializedResult<PlaceDTO>` from Server Actions instead of 
> `Either<Error, Place>`.

## Checklist
- [x] Define SerializedResult type | Context: type-safe deserialization contract
  | AC: exported type with success: boolean discriminator
- [x] Update usePlaces.ts SWR fetcher | Context: getUserPlaces returns 
  SerializedResult<PlaceDTO[]> | AC: throws on !success, returns data on success
- [x] Update CreatePlaceForm submit handler | Context: createPlace returns 
  SerializedResult<PlaceDTO> | AC: checks .success instead of .isLeft()
- [x] Verify PlaceList compatibility | Context: ensure IPlace matches PlaceDTO 
  structure | AC: no type errors, renders correctly
- [x] Update usePlaces.ts types | Context: SWR generic should use IPlace[] | AC:
  correct return type inference for consumers
- [x] Add test coverage for usePlaces | Context: validate error handling for 
  SerializedResult | AC: tests verify throw on failure, return on success
- [x] Add test coverage for CreatePlaceForm | Context: validate new success/error
  paths | AC: tests verify toast messages for both outcomes

## Plan
Infrastructure → Types → define SerializedResult<T> interface
Infrastructure → SWR → update usePlaces fetcher to handle SerializedResult
Infrastructure → SWR → update usePlaces return type annotations
UI → CreatePlaceForm → replace result.isLeft() with !result.success
UI → CreatePlaceForm → replace result.value with result.data/result.error
UI → PlaceList → verify no changes needed (already uses IPlace[])
Testing → usePlaces → add Vitest tests for success/error scenarios
Testing → CreatePlaceForm → add Vitest tests for new result handling
