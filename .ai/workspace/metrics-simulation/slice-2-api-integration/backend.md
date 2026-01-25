# Slice 2: API Integration - Backend Plan

## Summary
Integrate with metrics-simulator service via HTTP adapter implementing
MetricsRepository port. Expose Server Action to request place metrics CSV.

## Checklist
- [x] Define MetricsRepository port interface | Context: boundary for metric
  data access following hexagonal architecture | AC: interface exports
  getMetricsForPlace returning Either<Error, string>
- [x] Create PlaceMetrics value object | Context: domain model wrapping CSV
  data with placeId | AC: immutable class with validation, toDTO method
- [x] Implement HttpMetricsAdapter | Context: infrastructure adapter calling
  simulator via fetch with 15s timeout | AC: POST to
  http://metrics-simulator:4000/metrics, handles network errors
- [x] Create GetPlaceMetricsUseCase | Context: application orchestration layer
  validating placeId format | AC: calls repository, returns Either with typed
  errors (InvalidPlaceId, NetworkError, SimulatorTimeout)
- [x] Add Server Action requestPlaceMetrics | Context: Next.js entry point for
  client requests | AC: validates session, calls use case, serializes result
- [x] Create MetricsError union type | Context: explicit domain error handling
  | AC: discriminated union with NetworkError, SimulatorTimeout, InvalidPlace
- [x] Write tests for HttpMetricsAdapter | Context: verify retry logic and
  timeout handling | AC: mocks fetch, asserts 10s+ response time handled
- [x] Write tests for GetPlaceMetricsUseCase | Context: business rule
  documentation | AC: describes "Given invalid placeId, Then returns
  InvalidPlaceId error"

## Plan
Domain → ValueObject → define PlaceMetrics with placeId + csvData
Domain → ErrorType → create MetricsError union (Network, Timeout, Invalid)
Domain → Port → define MetricsRepository interface with getMetricsForPlace
Application → UseCase → implement GetPlaceMetricsUseCase orchestration
Infrastructure → Adapter → implement HttpMetricsAdapter with fetch + timeout
Infrastructure → Action → create src/app/actions/metrics.ts Server Action
Infrastructure → Test → mock fetch, verify timeout/retry/error scenarios
Application → Test → verify use case orchestrates repository correctly
