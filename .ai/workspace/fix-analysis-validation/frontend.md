# Fix Analysis Validation - Frontend Plan

## Summary
Enhance `HttpAnalyzesService` resilience by adding debug logging and ensuring
correct parsing of NestJS response envelope `{ statusCode, data, message }`.
Current implementation handles the format but lacks visibility for debugging.

## Checklist
- [x] Add debug logging to `mapToAnalysisResult` | Context: Log raw response body before parsing to diagnose format issues | AC: Console shows full response structure when analysis runs
- [x] Verify envelope parsing logic | Context: Ensure L200-220 correctly extracts `data.data.{output,duration,executedAt,projectId}` | AC: Code review confirms correct nesting access
- [x] Add error case logging | Context: Log response structure when validation fails at L232 | AC: Console error includes stringified response
- [x] Test with mock backend response | Context: Unit test with realistic NestJS envelope | AC: `HttpAnalyzesService.test.ts` covers envelope format
- [x] Document expected format | Context: Add JSDoc to `mapToAnalysisResult` with backend contract | AC: Comment shows exact JSON structure expected
- [x] Validate metadata shape | Context: Ensure `AnalysisResult.metadata` matches backend DTO | AC: L213-217 correctly maps all fields from `Analysis.toDTO()`

## Plan

**Current State:**
- Backend returns: `{ statusCode: 200, data: { projectId, executedAt, 
  duration, output }, message: "..." }`
- Frontend expects: `AnalysisResult = { status: "success", output: string, 
  metadata?: { duration, executedAt, projectId } }`
- `mapToAnalysisResult` (L198-234) handles envelope BUT lacks logging

**Issues Identified:**
1. No visibility into raw response body during failures
2. Silent fallback to legacy format (L223-230) may hide issues
3. Error logging (L232) doesn't show what data was received

**Layers & Actions:**

Infrastructure → HttpAnalyzesService → Add debug logging at L158
```typescript
const data = await response.json();
console.log('[HttpAnalyzesService] Raw response:', 
  JSON.stringify(data, null, 2));
return this.mapToAnalysisResult(data);
```

Infrastructure → HttpAnalyzesService → Document contract at L196
```typescript
/**
 * Map backend response to AnalysisResult
 * Expected format: { statusCode: 200, data: { projectId, executedAt, 
 * duration, output }, message }
 */
```

Infrastructure → HttpAnalyzesService → Enhance error logging at L232
```typescript
console.error('Invalid analysis result format. Expected envelope with data',
  'Received:', JSON.stringify(data, null, 2));
```

Infrastructure → HttpAnalyzesService.test.ts → Add envelope test
```typescript
it('should parse NestJS envelope format', () => {
  const mockResponse = {
    statusCode: 200,
    data: {
      projectId: 'test-id',
      executedAt: '2026-01-27T...',
      duration: 1500,
      output: 'Analysis complete'
    },
    message: 'Analysis completed successfully'
  };
  // Assert correct mapping to AnalysisResult
});
```

Domain → AnalysisResult type → Verify metadata fields (L29)
- Current: `metadata?: Record<string, unknown>`
- Backend provides: `{ duration: number, executedAt: string, projectId: string }`
- Action: Consider typing metadata explicitly OR document contract

**Expected Response Structure:**
```json
{
  "statusCode": 200,
  "data": {
    "projectId": "550e8400-e29b-41d4-a716-446655440000",
    "executedAt": "2026-01-27T10:30:00.000Z",
    "duration": 1234,
    "output": "{\n  \"metrics\": {...}\n}"
  },
  "message": "Analysis completed successfully"
}
```

**Current Parsing Logic (L200-220):**
✓ Checks `data.data` exists (L203)
✓ Checks `output` field present (L205)
✓ Maps `output` to string (L210-212)
✓ Extracts metadata (L213-217)
✓ Returns Either.right(result) (L219)

**Validation:**
- Envelope check works correctly
- Missing: Type guard for required fields (duration, executedAt, projectId)
- Missing: Debug trace for successful parsing path
