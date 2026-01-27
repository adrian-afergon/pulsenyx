# Random Execution Time - Frontend Plan

## Summary
> Update client-side timeout to 200s to accommodate new backend processing
> time (up to 3 minutes) and add user-facing progress indicator.

## Checklist
- [x] Update HttpAnalyzesService runAnalysis timeout to 200,000ms | Context: 
Backend now takes up to 180s, need buffer | AC: timeoutMs = 200000 in 
runAnalysis method
- [x] Add "Processing may take up to 3 minutes" message in PlaceDetailsView | 
Context: User needs feedback during long-running operation | AC: Helper text 
visible when isMutating is true
- [x] Verify timeout error handling still works | Context: Ensure AnalyzesTimeout 
error triggers correctly at 200s | AC: Test passes for timeout scenario
- [x] Update PlaceDetailsView test for new UI text | Context: New helper message 
needs test coverage | AC: Test verifies message appears during analysis

## Plan
Infrastructure → HttpAnalyzesService → update runAnalysis timeoutMs 200000
UI → PlaceDetailsView → add processing-time helper text below AnalysisButton
UI → PlaceDetailsView → conditionally render when isMutating true
Infrastructure → HttpAnalyzesService.test → verify timeout at 200s threshold
UI → PlaceDetailsView.test → assert helper text present during mutation
