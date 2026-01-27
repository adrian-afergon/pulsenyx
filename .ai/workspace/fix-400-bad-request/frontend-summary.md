# Fix 400 Bad Request - Frontend Summary

## Status
COMPLETED (8/8 items)

## Files Changed
- `packages/web-app/src/domain/errors/AnalyzesError.ts` (modified)
  - Added `AnalyzesValidationError` class with `kind = "AnalyzesValidationError"`
  - Updated `AnalyzesError` union type to include new error class
  - Updated `isAnalyzesError()` type guard to check for `AnalyzesValidationError`

- `packages/web-app/src/infrastructure/adapters/HttpAnalyzesService.ts` (modified)
  - Imported `AnalyzesValidationError`
  - Updated metrics validation to return `AnalyzesValidationError` instead of generic `Error`
  - Request body correctly uses: `name`, `description` (not `placeName`/`placeDescription`)
  - Confirmed `placeId` is not included in request body

- `packages/web-app/src/infrastructure/adapters/HttpAnalyzesService.test.ts` (modified)
  - Imported `AnalyzesValidationError` for type assertions
  - Updated header-only CSV test to verify `instanceof AnalyzesValidationError`
  - Updated header-only CSV test to verify `fetch` was not called
  - Updated empty CSV test to verify `instanceof AnalyzesValidationError`
  - Updated empty CSV test to verify `fetch` was not called
  - Existing tests verify correct request body structure with `name`, `description`, no `placeId`

## Tests
- ✅ 13 passed, 0 failed
- Command: `npm test -w @pulsenyx/web-app -- HttpAnalyzesService.test.ts`
- All tests verify:
  - CSV parsing with numeric/string values
  - Request body structure (name, description, coordinates, metrics)
  - No placeId in request
  - Empty CSV validation (returns AnalyzesValidationError, no fetch call)
  - Header-only CSV validation (returns AnalyzesValidationError, no fetch call)
  - Network error handling
  - Timeout handling
  - Server error handling

## Decisions
- **AnalyzesValidationError Class**: Created as standalone error class (not extending AnalyzesServerError) because validation errors are client-side, not server responses. This maintains clear separation of concerns between validation failures and HTTP errors.

- **Validation Logic Location**: Placed validation after CSV parsing but before HTTP request to fail fast without network overhead. Validation checks `Object.keys(metricsObject).length === 0` to detect empty metrics.

- **Error Union Type**: Added `AnalyzesValidationError` to explicit `AnalyzesError` union type to maintain type-safe error handling throughout application. Type guard `isAnalyzesError()` updated accordingly.

- **Fetch Prevention**: When validation fails, `clearTimeout()` is called before returning error, ensuring no lingering timeout side effects. Fetch is never invoked for invalid inputs.

## Blockers
- None. All plan items completed successfully.
