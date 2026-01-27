# Fix 400 Bad Request - Frontend Plan

## Summary
> Fix property name mismatch between frontend request and backend DTO, add
> validation for empty metrics to prevent unnecessary HTTP requests.

## Checklist
- [ ] Rename `placeName` → `name` in requestBody | Context: Backend
      CreateProjectCommand expects `name` not `placeName` | AC: Request
      body uses `name` property
- [ ] Rename `placeDescription` → `description` in requestBody | Context:
      Backend CreateProjectCommand expects `description` not
      `placeDescription` | AC: Request body uses `description` property
- [ ] Remove `placeId` from requestBody | Context: Backend
      CreateProjectCommand does not include `placeId` field | AC: Request
      body excludes `placeId`
- [ ] Add AnalyzesValidationError class | Context: Need domain error for
      client-side validation failures | AC: New error class extends Error
      with `kind` discriminant
- [ ] Validate metrics object before HTTP request | Context: Empty metrics
      `{}` causes backend 400; fail fast on client | AC: Return
      AnalyzesValidationError if metrics empty
- [ ] Update test: verify request body structure | Context: Tests currently
      verify old property names (`placeName`, `placeDescription`,
      `placeId`) | AC: Tests assert `name`, `description`, no `placeId`
- [ ] Add test: empty CSV returns validation error | Context: Empty/
      header-only CSV should not make HTTP request | AC: Test verifies
      Left(AnalyzesValidationError) without fetch call
- [ ] Add test: header-only CSV returns validation error | Context: CSV
      with only headers should fail validation | AC: Test verifies
      Left(AnalyzesValidationError) without fetch call

## Plan

### Domain Layer
**AnalyzesError** → Add AnalyzesValidationError
- Export new error class with `kind = "AnalyzesValidationError"`
- Add to AnalyzesError union type
- Update isAnalyzesError type guard

### Infrastructure Layer
**HttpAnalyzesService.createProject()** → Fix request body mapping
- Line 72: Remove `placeId: place.id,`
- Line 73: Change `placeName:` → `name:`
- Line 74: Change `placeDescription:` → `description:`

**HttpAnalyzesService.createProject()** → Add metrics validation
- After line 70 (metricsObject assignment)
- Add check: `if (Object.keys(metricsObject).length === 0)`
- Return `EitherModule.left(new AnalyzesValidationError(...))`
- Skip fetch entirely when metrics empty

### Test Layer
**HttpAnalyzesService.test.ts** → Update existing assertions
- Line 250-260: Update expected body structure
- Change `placeName` → `name`
- Change `placeDescription` → `description`
- Remove `placeId` from expected object

**HttpAnalyzesService.test.ts** → Add validation tests
- New test: "should return validation error for empty CSV"
  - Given: csvData = ""
  - When: createProject called
  - Then: result.isLeft() && error instanceof AnalyzesValidationError
  - Then: fetch not called (verify mock call count = 0)

- New test: "should return validation error for header-only CSV"
  - Given: csvData = "key,value"
  - When: createProject called
  - Then: result.isLeft() && error instanceof AnalyzesValidationError
  - Then: fetch not called (verify mock call count = 0)

### Architecture Rationale

**Property Mapping Fix:**
Backend `CreateProjectCommand` defines contract as:
```typescript
interface CreateProjectCommand {
  name: string;              // NOT placeName
  description: string;       // NOT placeDescription
  latitude: number;
  longitude: number;
  metrics: Record<string, number | string>;
  // NO placeId field
}
```

Frontend was sending mismatched schema causing 400 validation failure.

**Empty Metrics Validation:**
Current behavior: `parseMetricsCsv("")` returns `{}`, frontend sends to
backend, backend rejects with 400 "metrics cannot be empty".

Improvement: Validate on client before HTTP request:
- Saves network round-trip
- Provides immediate feedback
- Uses domain error (AnalyzesValidationError) for explicit handling
- Follows "fail fast" principle

**Error Handling Strategy:**
Add AnalyzesValidationError to explicit error union:
```typescript
type AnalyzesError =
  | AnalyzesNetworkError
  | AnalyzesTimeout
  | AnalyzesServerError
  | AnalyzesValidationError;  // ← New
```

This maintains functional error handling via Either monad, allowing UI
layer to pattern-match on error kind for user messaging.

### Files Modified
```
packages/web-app/src/
├── domain/errors/AnalyzesError.ts          (add AnalyzesValidationError)
├── infrastructure/adapters/
│   ├── HttpAnalyzesService.ts              (fix mapping + validation)
│   └── HttpAnalyzesService.test.ts         (update + add tests)
```

### Verification Commands
```bash
# Run tests
npm test HttpAnalyzesService.test.ts

# Type check
npm run type-check

# Integration test (if backend running)
# Should now succeed with valid CSV, fail gracefully with empty CSV
```
