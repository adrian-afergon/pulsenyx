# Analysis Observability - Frontend Plan

## Summary
> Improve error feedback for analysis failures by surfacing backend error
> details and enhancing toast notifications for better debugging UX.

## Checklist
- [x] Parse error name from server action | Context: backend now returns
  error.name field | AC: error.name passed to hook
- [x] Enhance error display in AnalysisResults | Context: show error type
  for debugging | AC: displays error.name when available
- [x] Add toast for analysis errors | Context: errors only show inline,
  need notification | AC: toast shows on analysis failure
- [x] Differentiate 4xx vs 5xx errors | Context: validation vs server
  errors need different messages | AC: user-friendly message for 4xx,
  technical for 5xx
- [x] Update useProjectAnalysis error handling | Context: preserve error
  metadata through hook | AC: error.name accessible in component
- [x] Add error.code to AnalysisResults display | Context: backend may
  include code field | AC: code shown when present in error result

## Plan

### Infrastructure → useProjectAnalysis Hook
- Parse SerializedResult.error.name field
- Throw Error with structured message including name
- Return error object with name/message properties

### UI → AnalysisResults Component  
- Add error.name display above message in errorContainer
- Conditionally render "Error Type: {name}" span
- Style errorType with monospace font, muted color

### UI → PlaceDetailsView Component
- Import Toast component and ToastMessage type
- Add toast state for error notifications
- Trigger error toast when useProjectAnalysis.error changes
- Map error.name to user-friendly messages:
  - AnalyzesValidationError → "Invalid request, check inputs"
  - AnalyzesServerError → "Server error, try again later"  
  - AnalyzesTimeout → "Request timed out, retry"
  - AnalyzesNetworkError → "Network issue, check connection"
  - Default → error.message

### Application → runProjectAnalysis Action
- Already returns error.name and error.message correctly
- No changes needed—validates current implementation

### Domain → AnalysisResult Type
- Verify error.code is optional string in type definition
- Already defined correctly—no changes needed
