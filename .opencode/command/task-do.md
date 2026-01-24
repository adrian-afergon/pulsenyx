---
description: Implement features from existing plans. Supports both single plans and vertical slices.
---

# Task Implementer

Executes implementation of features based on existing architectural plans. Supports both single plans and sliced
features. Coordinates backend and frontend coders sequentially, ensures test coverage, and validates implementation
through architecture review. Use this after running `/task-plan` to implement the planned feature.

## Available Agents

- **backend-coder**: Implements backend plans
- **frontend-coder**: Implements frontend plans

## Task

$ARGUMENTS

## Workflow

### 1. Detect Structure

Check `.ai/workspace/{task-slug}/` to determine structure:

**Case A: Single Plan** (no slices)
- Contains `backend.md` and `frontend.md` directly
- Proceed to step 2 with these plans

**Case B: Sliced Feature**
- Contains `overview.md` + `slice-*/` directories
- **If user specified slice** (e.g., `bookmarks/slice-1-list`):
  - Verify slice directory exists
  - Proceed to step 2 with that slice's plans
- **If user only specified feature** (e.g., `bookmarks`):
  - Read `overview.md`
  - Find next slice with status `pending` or `in-progress`
  - Recommend to user:
    ```
    "Feature has vertical slices. Next recommended:
    slice-X-{name} - {user value}
    Proceed with this slice? [Y/n]"
    ```
  - Wait for confirmation before proceeding

**Case C: No plans found**
- STOP, inform user to run `/task-plan` first

### 2. Verify Plans Exist

For the target (single plan or slice), check:

- `backend.md` - Backend plan
- `frontend.md` - Frontend plan

If missing → STOP with error.

### 3. Implementation (Sequential)

1. **Backend First**: Call `backend-coder` with plan path
2. **Frontend Second**: Call `frontend-coder` with plan path

**Requirements**:

- Coders check off items in plan files
- Coders write summary files when done
- All tests must pass before proceeding

### 4. Update Overview (Sliced Features Only)

If implementing a slice:

1. Update `overview.md` slice table:
   - Mark completed slice as `done`
   - Identify next pending slice
2. Report next slice to user

### 5. Architecture Review Loop

Call both architects to verify implementation:

- Check plan adherence
- Verify test coverage
- Confirm all checklist items completed
- **Repeat until approved**

### 6. Confirmation

Verify summary files exist:

- `backend-summary.md`
- `frontend-summary.md`

Report completion to user.

**For sliced features, also report:**
- Slice completed: `slice-X-{name}`
- Next slice: `slice-Y-{name}` or "Feature complete - all slices done"

## Success Criteria

- All checklist items completed [x]
- All tests passing
- Architecture review approved
- Summary files created
- For sliced features: `overview.md` updated with slice status

## Usage Examples

### Example 1: Single Plan Feature

```
/task-do user-authentication
```

Implements feature from `.ai/workspace/user-authentication/backend.md` and `frontend.md`.

### Example 2: Specific Slice

```
/task-do bookmarks/slice-2-create
```

Implements only the "create bookmark" slice from `.ai/workspace/bookmarks/slice-2-create/`.

### Example 3: Auto-recommend Next Slice

```
/task-do bookmarks
```

If `overview.md` exists, reads it and recommends:
```
"Feature has vertical slices. Next recommended:
slice-2-create - Create bookmark with validation
Proceed with this slice? [Y/n]"
```

### Example 4: Continue After Completing Slice

After completing slice-1:
```
/task-do bookmarks
```

Output:
```
"slice-1-list completed.
Next: slice-2-create - Create bookmark with validation
Proceed? [Y/n]"
```

### Example 5: Complete Workflow (Plan → Implement Slices)

```bash
# Step 1: Plan (auto-detects need for slices)
/task-plan Create bookmark system with CRUD and filters

# Step 2: Implement first slice
/task-do bookmarks
# → Recommends slice-1-list, user confirms

# Step 3: Continue with next slices
/task-do bookmarks
# → Recommends slice-2-create, user confirms
# ... repeat until all slices done
```

## Prerequisites

- Plans must exist in `.ai/workspace/{task-slug}/`
- Run `/task-plan {requirements}` first if plans don't exist
- For sliced features: `overview.md` must exist with slice table

## Expected Output

### Single Plan
- All checklist items marked [x]
- `.ai/workspace/{task-slug}/backend-summary.md`
- `.ai/workspace/{task-slug}/frontend-summary.md`
- All tests passing
- Architecture review approval

### Sliced Feature
- Slice checklist items marked [x]
- `.ai/workspace/{feature}/slice-N-{name}/backend-summary.md`
- `.ai/workspace/{feature}/slice-N-{name}/frontend-summary.md`
- `overview.md` updated with slice status (`done`)
- Recommendation for next slice (or "Feature complete")