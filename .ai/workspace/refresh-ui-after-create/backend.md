# Refresh UI After Create - Backend Plan

## Summary
> Optional: Add `revalidatePath` to `createPlace` Server Action for future
> hybrid rendering scenarios. Not required for current SWR-based dashboard.

## Checklist
- [x] Add `revalidatePath('/dashboard')` import | Context: Next.js cache
  invalidation for Server Components | AC: Import from 'next/cache'
- [x] Call `revalidatePath` after successful creation | Context: Future-proof
  for SSR/ISR pages | AC: Called after line 46 in success branch

## Plan
```
Infrastructure → ServerAction → Add revalidatePath (optional)
- Import `revalidatePath` from 'next/cache' at top of file
- Call `revalidatePath('/dashboard')` after line 46
- Does NOT affect current SWR client-side cache
- Useful if dashboard switches to Server Component pattern later
```

### Implementation Notes
- Current dashboard is client component using SWR - this won't affect it
- Frontend SWR `mutate()` is the PRIMARY solution for UI refresh
- This is defensive programming for architectural flexibility
- No harm adding it even if unused (Next.js will no-op if not needed)

### Files Modified
- `src/app/actions/places.ts` (add import + revalidatePath call)

### Acceptance Criteria
Given createPlace succeeds
When revalidatePath is called
Then Next.js cache for '/dashboard' is invalidated
And future SSR requests see updated data
