# Random Execution Time - Backend Plan

## Summary
> Add random sleep (1-180s) to Python analysis script and increase timeout
> limits across the stack to support 3-minute execution window.

## Checklist
- [x] Update Python script with random sleep | Context: simulate realistic
      analysis duration | AC: script sleeps 1-180s before returning result
- [x] Increase PythonAnalysisAdapter timeout to 200s | Context: current 30s
      timeout will kill process before max 180s sleep completes | AC: adapter
      timeout set to 200000ms (200s with 20s buffer)
- [x] Increase HttpAnalyzesService timeout to 200s | Context: current 60s
      frontend timeout will abort request before backend completes | AC:
      runAnalysis uses 200000ms timeout (200s with 20s buffer)
- [x] Verify end-to-end execution | Context: ensure UI loading state persists
      for full duration | AC: manual test with analysis runs ~30-60s shows
      proper loading state without timeout errors

## Plan
Infrastructure → PythonScript → add random.randint(1,180) + time.sleep()
Infrastructure → PythonAnalysisAdapter → update timeout param from 30000 to 200000
Infrastructure → HttpAnalyzesService → update timeoutMs in runAnalysis from 60000 to 200000
Testing → Manual → trigger analysis and verify no timeout errors occur

