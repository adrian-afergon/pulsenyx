# Slice 2: API Integration - Backend Summary

## Status
✅ COMPLETED - All 8 checklist items implemented and tested

## Files Created
1. **src/domain/ports/MetricsRepository.ts** - Port interface defining metrics data access boundary
2. **src/domain/PlaceMetrics.ts** - Value object wrapping CSV data with placeId validation
3. **src/domain/errors/MetricsError.ts** - Error union type with NetworkError, SimulatorTimeout, InvalidPlaceId
4. **src/infrastructure/adapters/HttpMetricsAdapter.ts** - HTTP adapter implementing MetricsRepository with 15s timeout and abort handling
5. **src/infrastructure/adapters/HttpMetricsAdapter.test.ts** - Adapter tests covering fetch mocking, timeout, network errors
6. **src/application/use-cases/GetPlaceMetricsUseCase.ts** - Use case orchestrating repository with placeId validation
7. **src/application/use-cases/GetPlaceMetricsUseCase.test.ts** - Use case tests with invalid placeId and error scenarios
8. **src/app/actions/metrics.ts** - Server Action implementing requestPlaceMetrics with session validation

## Files Modified
- **.ai/workspace/metrics-simulation/slice-2-api-integration/backend.md** - Checked off all items

## Architecture Implementation
✅ **Hexagonal Architecture** - Clean separation of concerns:
- **Domain Layer**: MetricsRepository port, PlaceMetrics value object, MetricsError union
- **Application Layer**: GetPlaceMetricsUseCase orchestrating business logic
- **Infrastructure Layer**: HttpMetricsAdapter implementing port, requestPlaceMetrics Server Action

## Tests
- **Total**: 112 passed (9 new tests added)
- **Command**: `npm test -- --run`
- **Coverage**:
  - HttpMetricsAdapter (7 tests): successful responses, error handling, timeout, network errors, endpoint verification
  - GetPlaceMetricsUseCase (9 tests): valid/invalid placeId, error propagation, repository orchestration

## Key Decisions

### 1. Error Handling with Discriminated Union
- Created explicit `MetricsError` types (NetworkError, SimulatorTimeout, InvalidPlaceId) extending Error
- Enables type-safe error handling at application boundaries
- Facilitates client-side error differentiation (e.g., UI messaging)

### 2. Timeout Implementation with AbortController
- Used native AbortController for 15s timeout (configurable)
- Properly clears timeout on success to prevent memory leaks
- Catches AbortError and converts to SimulatorTimeout

### 3. MetricsRepository Port Pattern
- Defined minimal port interface (getMetricsForPlace)
- Returns Either<Error, string> consistent with existing code patterns
- Allows future adapter implementations (mock, database, etc.)

### 4. Validation in Use Case
- PlaceId validation happens in GetPlaceMetricsUseCase
- Prevents invalid requests from reaching the adapter
- Separates validation logic from infrastructure concerns

### 5. Server Action Integration
- Follows existing pattern from createPlace action
- Validates session before executing use case
- Serializes Either<Error, PlaceMetricsDTO> to SerializedResult
- Returns typed response for Next.js serialization

## Test Strategy

### HttpMetricsAdapter Tests
- Mock global fetch to simulate various scenarios
- Test success path (CSV data returned)
- Test error paths: non-ok response, timeout (AbortError), network errors
- Verify correct endpoint and payload
- Test custom timeout configuration

### GetPlaceMetricsUseCase Tests
- Mock MetricsRepository for controlled test scenarios
- Test valid placeId with data retrieval
- Test invalid placeIds: empty, whitespace-only, null-like
- Test error propagation: NetworkError, SimulatorTimeout
- Test alphanumeric and special character handling in placeId
- Verify repository orchestration

## No Blockers
All requirements from the plan were clear and implementable. The hexagonal architecture patterns established in Slice 1 provided solid foundations for this integration work.

## Acceptance Criteria Met

✅ MetricsRepository interface exports getMetricsForPlace returning Either<Error, string>
✅ PlaceMetrics is immutable class with validation and toDTO method
✅ HttpMetricsAdapter POSTs to http://metrics-simulator:4000/metrics with 15s timeout, handles network errors
✅ GetPlaceMetricsUseCase calls repository, returns Either with typed errors (InvalidPlaceId, NetworkError, SimulatorTimeout)
✅ requestPlaceMetrics Server Action validates session, calls use case, serializes result
✅ MetricsError is discriminated union with NetworkError, SimulatorTimeout, InvalidPlaceId
✅ HttpMetricsAdapter tests mock fetch and assert timeout handling
✅ GetPlaceMetricsUseCase tests document business rule: "Given invalid placeId, Then returns InvalidPlaceId error"
