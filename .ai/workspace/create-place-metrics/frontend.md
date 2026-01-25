# Create Place Metrics Integration - Frontend Plan

## Summary
> Sync frontend types/enums with backend schema changes (new OBTAINING_METRICS
> status + metricsData field). Ensure existing Create Place form handles 10s+
> blocking delay without timeout or UX degradation.

## Checklist
- [ ] Add OBTAINING_METRICS to PlaceStatus enum | Context: Backend now assigns this status during metrics fetch | AC: Enum matches backend schema exactly
- [ ] Add optional metricsData to PlaceDTO interface | Context: Backend returns csvData string on Place | AC: TypeScript compiles, field typed as string or null/undefined
- [ ] Update Place domain entity constructor/interface for metricsData | Context: Domain model must reflect new optional field | AC: Place.toDTO() includes metricsData, tests pass
- [ ] Verify CreatePlaceForm maintains isSubmitting=true during delay | Context: 10s backend blocking could confuse user if button re-enables early | AC: Button stays disabled until server action resolves
- [ ] Add test for CreatePlaceForm handling 10s response time | Context: Prevent regressions if Next.js has default timeouts | AC: Test mocks slow createPlace (10s+), form stays in submitting state

## Plan
Domain → PlaceStatus → add OBTAINING_METRICS = "obtaining_metrics"
Domain → PlaceDTO → add metricsData?: string | null
Domain → Place (IPlace + class) → add readonly metricsData field
Domain → Place.toDTO() → include metricsData in return
UI → CreatePlaceForm → verify isSubmitting logic (no changes needed)
UI → CreatePlaceForm.test → add slow response test case
