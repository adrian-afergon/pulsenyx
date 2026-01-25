# Filter Public Places - Backend Plan

## Summary
> Add repository method to filter places by PUBLIC visibility for Observatory
> page display. Modifies repository interface, Prisma adapter, and API route.

## Checklist
- [x] Add `getPublicPlaces()` to PlaceRepository interface | Context: explicit
  method better than modifying getAll() semantics | AC: method signature
  returns `Promise<Either<Error, Place[]>>`
- [x] Implement `getPublicPlaces()` in PrismaPlaceAdapter | Context: queries DB
  with visibility filter | AC: Prisma query uses `where: { visibility: 
  'PUBLIC' }`, returns domain Place entities
- [x] Implement `getPublicPlaces()` in MockPlaceAdapter | Context: maintain
  test compatibility | AC: filters in-memory places by PlaceVisibility.PUBLIC
- [x] Add `getPublicPlaces()` method to PlaceService | Context: application
  layer orchestration | AC: delegates to repository.getPublicPlaces()
- [x] Update API route to use `getPublicPlaces()` | Context: Observatory
  endpoint should return only public places | AC: GET /api/places calls
  placeService.getPublicPlaces() instead of getAll()
- [x] Add unit tests for PrismaPlaceAdapter.getPublicPlaces() | Context:
  verify filtering behavior | AC: test returns only PUBLIC places, excludes
  PRIVATE places
- [x] Add unit tests for PlaceService.getPublicPlaces() | Context: verify
  service orchestration | AC: test calls repository method correctly

## Plan
Domain → PlaceRepository interface → add getPublicPlaces() signature
Infrastructure → PrismaPlaceAdapter → implement with Prisma where clause
Infrastructure → MockPlaceAdapter → implement with array filter
Application → PlaceService → add getPublicPlaces() orchestration method
Infrastructure → API route → switch from getAll() to getPublicPlaces()
Infrastructure → Tests → verify filtering behavior at adapter layer
Application → Tests → verify service delegation
