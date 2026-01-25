# Place Details Page - Backend Summary

## Status
✅ COMPLETED

All 7 checklist items implemented and tested successfully.

## Files Changed

### Created
- `src/domain/errors/PlaceError.ts` - PlaceNotFoundError and UnauthorizedAccessError domain errors
- `src/application/use-cases/GetPlaceByIdUseCase.ts` - Use case for retrieving a place by ID with optional user context
- `src/application/use-cases/GetPlaceByIdUseCase.test.ts` - Test suite for GetPlaceByIdUseCase

### Modified
- `src/domain/ports/PlaceRepository.ts` - Updated `getById(id: string, userId?: string)` signature to return `Either<PlaceError, Place>`
- `src/infrastructure/adapters/PrismaPlaceAdapter.ts` - Implemented authorization logic in `getById` method
- `src/infrastructure/adapters/MockPlaceAdapter.ts` - Updated `getById` to match new interface signature with authorization
- `src/app/actions/places.ts` - Added `getPlaceById` server action

## Tests
- ✅ 124 total tests passed (including 5 new tests for GetPlaceByIdUseCase)
- Command: `npm test`
- All test files pass

## Decisions

### 1. PlaceError Union Type
Created a union type `PlaceError = PlaceNotFoundError | UnauthorizedAccessError` to provide type-safe error handling. This allows the repository and use case to return specific error types that can be pattern-matched by consumers.

### 2. Authorization Logic in Repository
Implemented authorization check at the repository level (PrismaPlaceAdapter.getById) rather than in the use case. This follows the principle that business rules about data access belong in the infrastructure layer where the actual data access occurs.

### 3. Optional userId Parameter
Made `userId` parameter optional in `getById(id, userId?)` to support:
- Fetching public places without authentication
- Owner-only access when userId is provided
- Constraint: public places are always accessible, private places require owner access

### 4. Server Action Session Handling
In `getPlaceById` server action, the userId is extracted from the session but not required. This allows:
- Unauthenticated users to view public places
- Authenticated users to view their own private places
- Proper error messages for unauthorized access attempts

## Implementation Details

### Domain Layer (PlaceError.ts)
- `PlaceNotFoundError`: Thrown when place doesn't exist
- `UnauthorizedAccessError`: Thrown when user lacks access permissions
- Both errors have explicit `kind` property for type guards

### Application Layer (GetPlaceByIdUseCase.ts)
- Validates placeId format (non-empty string)
- Delegates to repository for authorization
- Returns `Either<PlaceError, Place>` for functional error handling
- No business logic beyond validation; authorization handled by repository

### Infrastructure Layer
**PrismaPlaceAdapter.ts:**
- Checks if place exists → PlaceNotFoundError
- Authorization check:
  - If userId provided: allow if owner OR public
  - If userId not provided: allow only if public
- Returns UnauthorizedAccessError for access denials
- Catches exceptions and wraps in PlaceNotFoundError

**Server Action (places.ts):**
- Extracts userId from session (optional)
- Instantiates repository and use case
- Executes use case with placeId and optional userId
- Serializes Either result to SerializedResult<PlaceDTO>
- Returns DTO on success, error details on failure

## Testing Coverage
- ✅ Success case: public place retrieval without auth
- ✅ Success case: place retrieval with authenticated user
- ✅ Failure case: place not found
- ✅ Failure case: invalid placeId format (empty string)
- ✅ Failure case: invalid placeId format (whitespace-only)

## Blockers
None - all requirements implemented and tests passing.
