# Create Place Metrics Integration - Backend Plan

## Summary
> Integrate metrics analysis into place creation. Places must obtain
> environmental statistics from simulator (10s delay) before becoming ACTIVE.

## Checklist
- [x] Add `OBTAINING_METRICS` to PlaceStatus enum | Context: New intermediate state while fetching metrics | AC: Enum includes new status value
- [x] Add `metricsData` field to Prisma Place model | Context: Store CSV/JSON from simulator | AC: Migration adds nullable Text field for metrics storage
- [x] Update Place entity with metricsData property | Context: Domain model must reflect new data | AC: Place constructor/interface includes metricsData
- [x] Inject MetricsRepository into CreatePlaceUseCase | Context: Need access to fetch metrics | AC: Constructor accepts MetricsRepository parameter
- [x] Update CreatePlaceUseCase to fetch metrics after place creation | Context: Initial status OBTAINING_METRICS, block on response | AC: Use case calls getMetricsForPlace, waits for 10s response, updates to ACTIVE on success
- [x] Handle metrics fetch failure in CreatePlaceUseCase | Context: If metrics fail, place creation fails | AC: Return Left(Error) if metrics fetch returns Left
- [x] Update CreatePlaceUseCase tests with MetricsRepository mock | Context: Test both success and failure paths | AC: Tests cover metrics success, timeout, network error scenarios
- [x] Update Place toDTO to include metricsData | Context: API responses need metrics | AC: DTO includes metricsData field

## Plan
Infrastructure → Prisma schema → Add metricsData Text? field to Place model
Infrastructure → Prisma schema → Add OBTAINING_METRICS to PlaceStatus enum
Domain → PlaceStatus enum → Add OBTAINING_METRICS = "obtaining_metrics"
Domain → Place entity → Add metricsData: string | null to interface/class
Domain → Place entity → Update constructor to accept metricsData parameter
Domain → Place entity → Update toDTO() to include metricsData
Application → CreatePlaceUseCase → Add MetricsRepository to constructor
Application → CreatePlaceUseCase → Set initial status to OBTAINING_METRICS
Application → CreatePlaceUseCase → Call metricsRepo.getMetricsForPlace(id)
Application → CreatePlaceUseCase → Handle Either result, fail if Left
Application → CreatePlaceUseCase → Update place with metrics and ACTIVE status
Application → CreatePlaceUseCase → Save updated place with metrics
Infrastructure → Tests → Update CreatePlaceUseCase.test.ts with metrics mock
Infrastructure → Tests → Add test for successful metrics integration
Infrastructure → Tests → Add test for metrics timeout failure
Infrastructure → Tests → Add test for metrics network error failure
