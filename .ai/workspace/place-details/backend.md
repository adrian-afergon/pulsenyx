# Place Details Page - Backend Plan

## Summary
> Create backend infrastructure to fetch place by ID with metrics for
> the details page at `dashboard/:id`.

## Checklist
- [x] Create `GetPlaceByIdUseCase` | Context: encapsulate place retrieval 
  business logic in application layer | AC: returns Either<Error, Place>
- [x] Write tests for `GetPlaceByIdUseCase` | Context: validate behavior 
  with mock repository | AC: covers success, not found, and invalid ID cases
- [x] Add server action `getPlaceById` | Context: expose use case to Server
  Components | AC: returns SerializedResult<PlaceDTO> with metricsData
- [x] Add authorization check | Context: ensure users can only access their
  own places or public places | AC: returns AuthError for unauthorized access
- [x] Create `PlaceNotFoundError` domain error | Context: explicit error type
  for missing places | AC: type-safe error handling in Either pattern
- [x] Update `PlaceRepository` interface | Context: add authorization 
  parameter | AC: `getById(id, userId?)` returns Either<PlaceError, Place>
- [x] Update `PrismaPlaceAdapter.getById` | Context: add auth logic | AC: 
  checks ownerId === userId OR visibility === PUBLIC

## Plan
Domain → PlaceError → define PlaceNotFoundError, UnauthorizedAccessError
Domain → PlaceRepository → update getById(id, userId?) signature
Application → GetPlaceByIdUseCase → validate ID, call repository
Application → Test → mock repo, verify left/right paths
Infrastructure → PrismaPlaceAdapter → implement auth in getById
Infrastructure → Server Action → instantiate use case, serialize DTO
