# Fix 400 Bad Request - Backend Summary

## Status
COMPLETED

## Files Changed
- `packages/web-app/src/infrastructure/adapters/HttpAnalyzesService.ts` (modified)
  - Fixed property mapping: changed `placeName`/`placeDescription` to `name`/`description`
  - Removed unused `placeId` from request body
  - Added empty metrics validation: return `Left(error)` when metrics object is empty
  - Added detailed error message: "Metrics validation failed: metrics object cannot be empty"

- `packages/analyzes/src/infrastructure/ProjectController.ts` (modified)
  - Enhanced 400 error response with detailed validation information
  - Added logging of validation errors with error type and message
  - Response now includes:
    - statusCode: HttpStatus.BAD_REQUEST
    - message: detailed error message from domain
    - error: error class name (e.g., "InvalidMetricsError")
    - timestamp: ISO timestamp for debugging

- `packages/web-app/src/infrastructure/adapters/HttpAnalyzesService.test.ts` (modified)
  - Updated tests to verify corrected property names (`name`/`description` instead of `placeName`/`placeDescription`)
  - Removed assertion for `placeId` property and added negative assertion
  - Updated empty metrics tests:
    - "should return Left(error) for header-only CSV" now expects Left result
    - "should return Left(error) for empty CSV" now expects Left result with appropriate error message
  - All 13 tests passing

## Tests
- ✓ HttpAnalyzesService: 13 passed (7ms)
- ✓ Metrics domain tests: 31 passed
- ✓ Integration tests: 16 passed
- **Total: 60 tests passed**

Command: `npm test` (in respective packages)

## Decisions

1. **Property Mapping**: Changed request body to match `CreateProjectCommand` interface exactly
   - Reason: The analyzes service controller expects `name`/`description` fields, not `placeName`/`placeDescription`
   
2. **Empty Metrics Validation**: Implemented validation in HttpAnalyzesService before HTTP call
   - Reason: Prevents sending invalid data to backend and provides immediate feedback
   - Returns `Left(error)` for empty metrics (header-only or empty CSV)
   
3. **Enhanced Error Response**: Changed BadRequestException from string to object
   - Reason: Provides more context for debugging (error type, timestamp, detailed message)
   - Includes `error` field with error class name for client-side routing
   
4. **placeId Removal**: Removed placeId from request body
   - Reason: Not part of CreateProjectCommand schema; analyzes service doesn't use it

## Blockers
None - all requirements completed and tests passing

## Implementation Summary

The fix addresses the 400 Bad Request errors in three ways:

1. **Data Format**: HttpAnalyzesService now sends request body that exactly matches the CreateProjectCommand interface expected by ProjectController
   
2. **Validation**: Empty metrics are caught early with a clear error message before making the HTTP request

3. **Error Clarity**: When 400 errors occur, they now include detailed information about what validation failed, making debugging much easier

All changes follow the existing error handling patterns in the codebase and maintain backward compatibility with the domain layer.
