---
description: Create implementation plans for features by coordinating architects to design backend and frontend architecture
---

# Task Planner

Creates detailed implementation plans for new features by coordinating backend and frontend architects in parallel. Use
this command when starting a new feature to get structured, actionable plans before implementation.

## Available Agents

- **backend-architect**: Creates backend technical plans
- **frontend-architect**: Creates frontend technical plans

## Task

$ARGUMENTS

## Workflow

### 1. Requirements Analysis

**MANDATORY**: Before planning, analyze and clarify requirements.

- Present feature summary
- Explain main components
- Ask user preferences/constraints
- Wait for confirmation before proceeding

### 2. Size Evaluation

**MANDATORY**: After requirements analysis, evaluate if feature needs slicing.

**Slicing Triggers** (if ANY apply, must split):
- More than 3 CRUD operations
- More than 2 distinct user workflows
- Estimated >8 checklist items per side (backend/frontend)

**If triggered:**
1. Identify logical slices by user value
2. Propose breakdown to user:
   ```
   "This feature is large. I recommend N vertical slices:
   1. slice-1-{name} - {user value}
   2. slice-2-{name} - {user value}
   ...
   Proceed with slices?"
   ```
3. Wait for user confirmation
4. If confirmed, create `overview.md` first, then call architects per slice

**overview.md format:**
```markdown
# {Feature} - Overview

## Summary
> What this feature delivers

## Slices (in implementation order)
| # | Slice | User Value | Status | Dependencies |
|---|-------|------------|--------|--------------|
| 1 | slice-1-{name} | {value} | pending | - |
| 2 | slice-2-{name} | {value} | pending | slice-1 |

## Architecture Notes
- Shared domain models
- Common infrastructure decisions
```

**Reference**: See `docs/guides/vertical-slices.md` for guidelines.

### 3. Architecture Planning (Parallel)

Call both architects simultaneously:

- **backend-architect**: API, data models, business logic, infrastructure
- **frontend-architect**: UI/UX, components, state management, user flows

**Output for single plan**: `.ai/workspace/{task-slug}/`
- `backend.md` - Backend implementation checklist
- `frontend.md` - Frontend implementation checklist

**Output for sliced feature**: `.ai/workspace/{feature}/`
```
├── overview.md
├── slice-1-{name}/
│   ├── backend.md
│   └── frontend.md
├── slice-2-{name}/
│   ├── backend.md
│   └── frontend.md
```

### 4. Confirmation

Verify plan files exist and report paths to user.

For sliced features, confirm:
- `overview.md` created with slice table
- Each slice directory has `backend.md` and `frontend.md`

## Success Criteria

- Requirements clarified with user
- Size evaluation completed (sliced if needed)
- Plan files created (max 8 items each)
- Plans follow structured format (Summary → Checklist → Plan)
- Each checklist item has context + acceptance criteria
- For sliced features: `overview.md` documents slice order and dependencies

## Usage Examples

### Example 1: New Feature

```
/task-plan Add user authentication with login, registration, and password recovery
```

**Result**: Creates plans in `.ai/workspace/user-authentication/` (slug auto-generated from requirements)

### Example 2: Feature Enhancement

```
/task-plan Add receipt upload and OCR to expense tracking
```

**Result**: Creates plans in `.ai/workspace/receipt-upload-ocr/` with integration to existing expense feature

### Example 3: Multi-module Feature

```
/task-plan Create reporting dashboard with data visualization, filters, and CSV/PDF export
```

**Result**: Creates plans in `.ai/workspace/reporting-dashboard/` covering all specified functionality

## Expected Output

### Single Plan (small feature)
- `.ai/workspace/{task-slug}/backend.md` - Backend checklist (≤8 items)
- `.ai/workspace/{task-slug}/frontend.md` - Frontend checklist (≤8 items)

### Sliced Feature (large feature)
- `.ai/workspace/{feature}/overview.md` - Slice order and dependencies
- `.ai/workspace/{feature}/slice-N-{name}/backend.md` - Backend checklist per slice
- `.ai/workspace/{feature}/slice-N-{name}/frontend.md` - Frontend checklist per slice

### Always
- Interactive confirmation of requirements before planning
- Size evaluation before architecture planning
- System automatically generates appropriate slug from requirements