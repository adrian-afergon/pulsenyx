# Fix Serialization - Backend Plan

## Summary
> Resolve Next.js Server Actions serialization error by converting `Either` 
> monads and domain entities (Place, Coordinates) to plain JSON objects.

## Checklist
- [x] Create serialization utility | Context: centralize serialization logic
  | AC: `serializeEither` converts Either<E,A> to SerializedResult<A>
- [x] Add toDTO method to Coordinates | Context: Coordinates is a class, 
  needs plain object conversion | AC: returns {latitude, longitude}
- [x] Add toDTO method to Place | Context: Place is a class, needs plain 
  object conversion | AC: returns plain object with nested coordinates
- [x] Define PlaceDTO type in domain | Context: consistent DTO type across 
  layers | AC: exported type matching ApiPlaceAdapter.PlaceDTO structure
- [x] Update createPlace action | Context: Server Actions require plain 
  objects | AC: returns SerializedResult<PlaceDTO> instead of Either
- [x] Update getUserPlaces action | Context: Server Actions require plain 
  objects | AC: returns SerializedResult<PlaceDTO[]> instead of Either
- [x] Update action imports/exports | Context: client code needs new types
  | AC: SerializedResult and PlaceDTO exported from actions module
- [x] Add error serialization helper | Context: Error objects not 
  serializable | AC: converts Error to { message, name } plain object

## Plan
Infrastructure → Serialization Utils → create serializeEither helper
Domain → Coordinates → add toDTO(): { latitude, longitude }
Domain → Place → add toDTO(): PlaceDTO using coordinates.toDTO()
Domain → Types → export PlaceDTO type definition
Infrastructure → Server Actions → wrap results with serializeEither
Infrastructure → Server Actions → map Place/Place[] to DTO before serialize
Infrastructure → Server Actions → update return types to SerializedResult
