# TypeScript Style Guide

## Overview

This document defines TypeScript coding standards for the RADM project. All TypeScript code must follow these rules to ensure consistency, type safety, and maintainability.

## Tooling

We use **Biome** for linting and formatting, and **TypeScript compiler** for type checking.

For detailed information about Biome setup, commands, and IDE integration, see the [Biome Tooling Guide](./biome.md).

## TypeScript Configuration

### Strict Mode (Mandatory)

These rules are enforced by the TypeScript compiler in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

**What Strict Mode Does:**
- `strict`: Enables all strict type checking options
- `noImplicitAny`: Error if a variable/parameter lacks a type annotation
- `noUncheckedIndexedAccess`: Array/object access returns `T | undefined`
- `noImplicitReturns`: Error if a function doesn't return in all code paths
- `noFallthroughCasesInSwitch`: Error on switch fallthrough without break

### Enforced Rules Summary

**By TypeScript Compiler (`tsconfig.json`):**
- ✅ Strict mode enabled
- ✅ No implicit any
- ✅ No implicit returns
- ✅ Checked indexed access

**By Biome (`biome.json`):**
- ✅ No explicit `any` type (ERROR)
- ✅ No unused variables/imports (ERROR)
- ✅ No default exports (ERROR, except entry points)
- ✅ Type-only imports required (ERROR)
- ✅ Use `const` for non-reassigned variables (ERROR)
- ✅ Naming conventions enforced (ERROR)
- ✅ Optional chaining preferred (ERROR)
- ✅ Template literals over concatenation (ERROR)

## Formatting Rules

All formatting is handled by Biome automatically:

- **Indentation**: 4 spaces
- **Quotes**: Single quotes for strings, double quotes for JSX
- **Semicolons**: Only when necessary (ASI-aware)
- **Line width**: 100 characters
- **Trailing commas**: Always (improves git diffs)
- **Arrow functions**: Always use parentheses
- **Bracket spacing**: Spaces inside object literals

These rules are automatically applied when you run `npm run format` or save files in your IDE.

## Linting Rules

### No Explicit Any

```typescript
// ❌ Bad
function process(data: any) {
  return data.value
}

// ✅ Good
function process(data: unknown) {
  if (typeof data === 'object' && data !== null && 'value' in data) {
    return (data as { value: string }).value
  }
  throw new Error('Invalid data')
}
```

### Named Exports Only

```typescript
// ❌ Bad
export default function Button() { }

// ✅ Good
export function Button() { }
```

**Exception**: Entry points (`main.tsx`, `App.tsx`) and config files can use default exports.

### Type-only Imports

```typescript
// ❌ Bad
import { User } from './types'

// ✅ Good
import type { User } from './types'
```

### Node.js Import Protocol

```typescript
// ❌ Bad
import { readFile } from 'fs'

// ✅ Good
import { readFile } from 'node:fs'
```

## Type Annotations

### Functions
Always annotate function parameters and return types:

```typescript
// ✅ Good: Clear types, documented
/**
 * Calculates the sum of two numbers
 * @param a - First number
 * @param b - Second number
 * @returns The sum of a and b
 */
export function add(a: number, b: number): number {
  return a + b
}

// ❌ Bad: Missing types
function add(a, b) {
  return a + b
}

// ❌ Bad: Return type missing
function add(a: number, b: number) {
  return a + b
}
```

### Variables
Let TypeScript infer types when obvious, but be explicit for complex cases:

```typescript
// ✅ Good: Inferred (obvious)
const count = 0 // TypeScript infers: number

// ✅ Good: Explicit (complex)
const users: User[] = []
const config: Record<string, string> = {}

// ❌ Bad: Unnecessary explicit type
const message: string = 'hello'
```

## Avoiding `any`

Never use `any` without justification. Use `unknown` or proper types instead.

```typescript
// ✅ Good: Proper type
function processData(data: { name: string; age: number }): void {
  console.log(data.name)
}

// ✅ Good: Unknown when truly dynamic
function processAny(data: unknown): void {
  if (typeof data === 'object' && data !== null) {
    console.log(data)
  }
}

// ❌ Bad: Using any
function processData(data: any): void {
  // Loses all type safety
}

// ⚠️ Acceptable with TODO: Type an issue reference
/**
 * TODO: type the data object properly (see issue #123)
 */
function processData(data: any): void {
  // ...
}
```

## Naming Conventions

Enforced by Biome's `useNamingConvention` rule (ERROR level):

- **Types/Interfaces**: PascalCase (`User`, `ApiResponse`)
- **Variables**: camelCase (`userName`, `apiUrl`) or CONSTANT_CASE (`MAX_RETRIES`)
- **Functions**: camelCase (`fetchUser`, `formatDate`) or PascalCase (components: `UserCard`)
- **Files**: camelCase for utilities, PascalCase for components

### Variables and Functions
Use `camelCase`:

```typescript
// ✅ Good
const userName = 'Alice'
function calculateTotal(): number { }

// ❌ Bad
const user_name = 'Alice'
const UserName = 'Alice'
```

### Classes and Interfaces
Use `PascalCase`:

```typescript
// ✅ Good
class UserAccount { }
interface UserProps { }

// ❌ Bad
class userAccount { }
interface user_props { }
```

### Constants
Use `UPPER_SNAKE_CASE` for true constants:

```typescript
// ✅ Good: Module-level constants
const MAX_RETRIES = 3
const API_TIMEOUT_MS = 5000
const DEFAULT_PAGE_SIZE = 20

// ✅ Also acceptable: camelCase for config objects
const apiConfig = {
  timeout: 5000,
  retries: 3,
}

// ❌ Bad: Inconsistent casing
const maxRetries = 3
const max_retries = 3
```

**Note:** Biome's naming convention allows both `CONSTANT_CASE` and `camelCase` for variables. Use `CONSTANT_CASE` for primitive constants that never change.

### Private Members
Use public readonly properties base on constructor definition for properties that should be accessible outside the class.:

```typescript
class User {

  constructor(
    public readonly id: string,
    public readonly password: string
  ) { }
  
}
```

### Factory Methods
Use `create` prefix for factory methods and use param object for multiple parameters and no sort order dependency:
```typescript
class User {
  private constructor(
    private readonly id: string,
    private readonly name: string
  ) { }
    
  static create(params: { id: string, name: string }): User {
    return new User(params.id, params.name)
  }
}
```
Properties validation should be done inside the factory method.

## Imports and Exports

### Prefer Named Exports
Named exports make dependencies explicit:

```typescript
// ✅ Good: Named export
export function formatDate(date: Date): string {
  return date.toISOString()
}

// Usage
import { formatDate } from './Date'

// ❌ Bad: Default export for utility
export default function formatDate(date: Date): string {
  return date.toISOString()
}
```

### Absolute Imports
Use absolute imports with aliases for better maintainability:

```typescript
// ✅ Good: Absolute import
import { Button } from '@app/components'
import { formatDate } from './Date'

// ❌ Bad: Relative imports
import { Button } from '../../../../components'
import { formatDate } from '../../../src/Date'
```

Configure in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@app/*": ["src/*"]
    }
  }
}
```

## Comments and Documentation

### Inline Comments
Use sparingly, only for **why**, not **what**:

```typescript
// ✅ Good: Explains intent
// We cache the result to avoid repeated API calls
const cached = new Map<string, Data>()

// ❌ Bad: Obvious from code
// Set count to 0
let count = 0
```

## Error Handling

Always handle errors explicitly:

```typescript
// ✅ Good: Explicit error type
async function fetchUser(id: string): Promise<User> {
  try {
    const response = await fetch(`/api/users/${id}`)
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`)
    }
    return response.json()
  } catch (error) {
    // Handle specific error types
    if (error instanceof TypeError) {
      console.error('Network error:', error)
    } else {
      console.error('Unexpected error:', error)
    }
    throw error
  }
}

// ❌ Bad: Silently swallowing errors
async function fetchUser(id: string): Promise<User | undefined> {
  try {
    const response = await fetch(`/api/users/${id}`)
    return response.json()
  } catch {
    return undefined // What went wrong?
  }
}
```

## Related Documentation

- [Biome Tooling Guide](./biome.md) - Biome setup and usage
- [Biome Configuration Reference](./biome-configuration.md) - Complete Biome rules and examples
- [React Style Guide](./react.md) - React-specific patterns
- [Naming Conventions](./naming-conventions.md) - Detailed naming rules
