# Exhaustive Project Analysis - Frontend Plan

## Summary
> Add "Run Analysis" button to place details view enabling users to trigger
> synchronous project analysis with loading states and result/error feedback.

## Checklist
- [x] Domain: Analysis types | Context: Define `AnalysisResult` DTO for API
  response | AC: TypeScript interface with success/error discriminated union
- [x] Infrastructure: API adapter method | Context: Extend `AnalyzesService`
  port with analysis endpoint | AC: Method returns `Either<AnalyzesError, AnalysisResult>`
- [x] Infrastructure: SWR mutation hook | Context: Wrap analysis call for UI
  state management | AC: Hook exposes `trigger`, `isMutating`, `data`, `error`
- [x] Application: Server action | Context: Authenticated endpoint calling
  analysis use case | AC: `runProjectAnalysis(placeId)` with auth validation
- [x] UI: Analysis button component | Context: Reusable trigger with loading
  state | AC: Shows spinner when loading, disabled during execution
- [x] UI: Results display component | Context: Render JSON/text output |
  AC: Styled container with copy-to-clipboard, expandable sections
- [x] UI: Integrate into PlaceDetailsView | Context: Add analysis section
  alongside metrics | AC: Button + results visible, errors shown via toast
- [x] Test: E2E flow coverage | Context: Verify loading→success and
  loading→error paths | AC: Tests pass for both happy/sad paths

## Plan

### Domain Layer
**AnalysisResult** → `src/domain/types.ts`
- Extend with discriminated union:
  ```ts
  type AnalysisResult = 
    | { status: 'success'; output: string; metadata?: Record<string, unknown> }
    | { status: 'error'; message: string; code?: string }
  ```

### Infrastructure Layer
**AnalyzesService Port** → `src/domain/ports/AnalyzesService.ts`
- Add method: `runAnalysis(projectId: string): Promise<Either<AnalyzesError, AnalysisResult>>`

**HttpAnalyzesService** → `src/infrastructure/adapters/HttpAnalyzesService.ts`
- Implement `runAnalysis`:
  - POST `/projects/:id/analysis`
  - Timeout: 60s (synchronous, may take time)
  - Map 4xx→ValidationError, 5xx→ServerError, timeout→AnalyzesTimeout

**SWR Hook** → `src/infrastructure/swr/useProjectAnalysis.ts`
- Wrap `useSWRMutation` with key `analysis-${projectId}`
- Fetch via server action `runProjectAnalysis(projectId)`
- Return: `{ trigger, isMutating, data, error, reset }`

### Application Layer
**Server Action** → `src/app/actions/analysis.ts`
- `runProjectAnalysis(placeId: string): Promise<SerializedResult<AnalysisResult>>`
  - Validate session (auth required)
  - Instantiate `HttpAnalyzesService`
  - Call `runAnalysis(placeId)`
  - Serialize Either→SerializedResult
  - Return DTO with success/error

### UI Layer
**AnalysisButton** → `src/components/dashboard/AnalysisButton.tsx`
- Props: `{ onTrigger: () => void; isLoading: boolean; disabled?: boolean }`
- Render: Primary button with spinner overlay when loading
- Accessibility: `aria-busy`, `aria-label="Run project analysis"`

**AnalysisResults** → `src/components/dashboard/AnalysisResults.tsx`
- Props: `{ result: AnalysisResult | null; error: string | null }`
- Conditional render:
  - Success: Expandable `<details>` with formatted JSON/text
  - Error: Red alert box with error message
  - Null: Empty fragment
- Features: Copy-to-clipboard icon button

**PlaceDetailsView** → `src/components/dashboard/PlaceDetailsView.tsx`
- Add analysis section after metrics:
  ```tsx
  <section className={styles.analysisSection}>
    <h2>Project Analysis</h2>
    <AnalysisButton onTrigger={handleRun} isLoading={isMutating} />
    <AnalysisResults result={data} error={error} />
  </section>
  ```
- Hook integration:
  ```ts
  const { trigger, isMutating, data, error } = useProjectAnalysis(place.id);
  const handleRun = () => trigger().catch(showToast);
  ```

**CSS Modules** → `PlaceDetailsView.module.css`, `AnalysisButton.module.css`
- `.analysisSection`: Grid area, border-top separator
- `.analysisButton`: Primary variant, loading spinner positioning
- `.resultsContainer`: Monospace font, max-height with scroll

### Testing Strategy
**Unit Tests**
- `HttpAnalyzesService.test.ts`: Mock fetch, verify timeout/error handling
- `useProjectAnalysis.test.ts`: Mock SWR, validate state transitions
- `AnalysisButton.test.ts`: Verify disabled state during loading
- `AnalysisResults.test.ts`: Snapshot success/error/null renders

**Integration Test**
- `PlaceDetailsView.test.ts`: 
  - Mock `useProjectAnalysis` hook
  - Simulate button click → verify `trigger` called
  - Mock success response → verify results displayed
  - Mock error → verify toast shown

### Dependencies
- Backend endpoint: `POST /projects/:id/analysis` (assumed ready)
- Existing: `Either`, `AnalyzesError`, toast system
- New: None (use existing patterns)

### Migration Notes
- No breaking changes
- Feature is additive (new section in place details)
- Backward compatible: Old places without analysis capability gracefully hide section
