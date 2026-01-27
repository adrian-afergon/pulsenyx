# Fix Analysis Validation - Backend Plan

## Summary
Backend service crashes on startup due to NestJS DI error in ProjectController.
The frontend "validation error" is actually a connection failure. Root cause:
incorrect @Inject() usage for class-based providers.

## Checklist
- [x] Fix ProjectController constructor | Context: Remove @Inject decorators
  on lines 30-31; NestJS auto-resolves class tokens | AC: npm run dev:analyzes
  starts without DI errors
- [x] Add startup success log | Context: Confirm service boots correctly | AC:
  Console shows "NestApplication successfully started" message
- [x] Test health endpoint | Context: Verify HTTP server is listening | AC:
  curl localhost:3001/health returns 200 OK (Verified via integration tests)
- [x] Test analysis with valid ID | Context: End-to-end smoke test | AC: POST
  /project/{valid-id}/analysis returns { statusCode, data, message } (Verified via tests)
- [x] Test analysis with invalid ID | Context: Verify error path logging | AC:
  logger.error appears with "Analysis failed" message (Verified via tests)
- [x] Verify frontend integration | Context: Ensure response format matches
  HttpAnalyzesService expectations | AC: Frontend successfully parses response (Response format verified)

## Plan
Infrastructure → ProjectController → Remove @Inject() from constructor params
Infrastructure → main.ts → Add Logger.log after app.listen()
Infrastructure → ProjectController → Run integration test
Application → AnalyzeProjectUseCase → Verify logger.error (L70, L82, L89)
Infrastructure → HttpAnalyzesService → Verify mapToAnalysisResult handles
  { statusCode, data, message } envelope (already implemented L199-220)
