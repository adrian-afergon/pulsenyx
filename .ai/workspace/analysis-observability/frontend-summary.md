# Analysis Observability - Frontend Summary

## Status
COMPLETED

## Files Changed
- `packages/web-app/src/infrastructure/swr/useProjectAnalysis.ts` (modified) - Enhanced error handling to preserve error name and message as structured object
- `packages/web-app/src/components/dashboard/AnalysisResults.tsx` (modified) - Updated to display error type (error.name) with proper styling
- `packages/web-app/src/components/dashboard/AnalysisResults.module.css` (modified) - Added errorType style for monospace display
- `packages/web-app/src/components/dashboard/PlaceDetailsView.tsx` (modified) - Integrated Toast component and error-to-message mapping

## Tests
- 201 passed, 0 failed
- Command: `npm test`
- All tests passing in web-app package

## Decisions

### 1. Error Object Structure in Hook
- Changed `useProjectAnalysis` to return error as `AnalysisError` object (`{ message, name }`) instead of string
- Attached error name to Error object using property `errorName` to preserve metadata through SWR mutations
- This approach maintains TypeScript type safety while propagating structured error information

### 2. Error Display in AnalysisResults
- Added conditional rendering of error type span with monospace font styling
- Shows "Error Type: {errorName}" when error.name is available
- Gracefully handles missing error name fields
- Error code display already existed in component for backend-provided codes

### 3. Toast Error Notifications in PlaceDetailsView
- Integrated Toast component for real-time error feedback
- Created `getErrorMessage()` mapping function to convert error names to user-friendly messages:
  - `AnalyzesValidationError` → "Invalid request, check inputs" (4xx-like)
  - `AnalyzesServerError` → "Server error, try again later" (5xx-like)
  - `AnalyzesTimeout` → "Request timed out, retry"
  - `AnalyzesNetworkError` → "Network issue, check connection"
  - Falls back to raw error message if name not recognized
- Toast automatically dismisses after 3 seconds (Toast component built-in behavior)
- Error toast shows whenever `useProjectAnalysis` error changes via useEffect hook

### 4. Graceful Degradation
- All components handle missing/null error fields gracefully
- No errors when error.name or error.code are undefined
- Works with existing error.code field already present in AnalysisResult type

## Implementation Details

### useProjectAnalysis Hook
- Introduced `AnalysisError` interface for type-safe error object
- Preserves error name from SerializedResult.error.name
- Returns error object (or null) instead of string
- Maintains backward compatibility with existing SWR mutation patterns

### AnalysisResults Component
- Updated props to accept `AnalysisError | null` instead of `string | null`
- Conditional rendering of error type with `{error.name &&}` guard
- Added `.errorType` CSS class for consistent styling with existing error display

### PlaceDetailsView Component
- Added imports for Toast component and ToastMessage type
- Created error name → user message mapping
- Added useEffect hook to trigger toast when error state changes
- Removed previous inline toast handling in favor of dedicated Toast component
- Maintained existing try-catch for async errors during trigger

## Blockers
- None
