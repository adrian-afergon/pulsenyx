# Unit Testing Guide

## Overview

Unit tests verify the behavior of individual functions, components, and services in isolation.

## Test Location Strategy

### Co-located Unit Tests

**Unit tests should be placed in the same directory as the code they test**, not in a separate `/tests` folder. This
keeps related code together and makes it easier to maintain.

**Structure:**

```
src/
├── components/
│   ├── Button.tsx              # Component source
│   └── Button.test.tsx         # Unit test (co-located)
├── hooks/
│   ├── useFetch.ts             # Hook source
│   └── useFetch.test.ts        # Unit test (co-located)
├── services/
│   ├── userApi.ts              # Service source
│   └── userApi.test.ts         # Unit test (co-located)
└── utils/
    ├── formatDate.ts           # Utility source
    └── formatDate.test.ts      # Unit test (co-located)
```

**Note:** Integration tests (which test multiple features working together) are different and go in
`/tests/integration/`. See [Integration Testing](./integration-testing.md) for details.

## Testing Stack

- **Runner**: Vitest
- **Framework**: Built-in (no external framework needed)
- **Component Testing**: @testing-library/react
- **User Interactions**: @testing-library/user-event
- **DOM Environment**: jsdom

## Team Standards (Mandatory)

All code must include tests before being considered complete:

### Rules

- **Deterministic tests**: No unmocked external dependencies; tests must produce consistent results
- **One test = one observable behavior**: Each test verifies a single, clear outcome
- **Coverage threshold**: Maintain coverage threshold set by the team (typically 80%+)
- **No external dependencies in unit tests**: Mock APIs, network requests, and file I/O
- **Tests are green**: All tests pass before PR merge

## Test Structure

### AAA Pattern: Arrange, Act, Assert

Every test follows three phases:

```typescript
import { describe, it, expect } from 'vitest'
import { add } from './add'

describe('add', () => {
  it('should return the sum of two numbers', () => {
    // Arrange: Set up test data
    const a = 5
    const b = 3

    // Act: Call the function
    const result = add(a, b)

    // Assert: Verify the result
    expect(result).toBe(8)
  })
})
```

### Naming Convention

- Use `describe` for test groups (feature or function name)
- Use `it` for individual test cases (describes what should happen)
- Test name should complete this sentence: "It should..."

```typescript
describe('UserService', () => {
  it('should return user by id', () => {
  })
  it('should throw error when user not found', () => {
  })
  it('should update user name', () => {
  })
})
```

## Pure Functions

Testing pure utility functions is straightforward:

```typescript
export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`
}

// Test: tests/formatCurrency.test.ts
describe('formatCurrency', () => {
  it('should format number as USD currency', () => {
    expect(formatCurrency(10)).toBe('$10.00')
    expect(formatCurrency(10.5)).toBe('$10.50')
  })

  it('should handle negative numbers', () => {
    expect(formatCurrency(-5)).toBe('$-5.00')
  })

  it('should handle zero', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })
})
```

## Component Testing

### Testing User Behavior

Test what users see and do, not implementation details:

```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Counter } from '../src/components/Counter'

describe('Counter', () => {
  it('should increment count when increment button is clicked', async () => {
    // Arrange
    render(<Counter initialValue = { 0 }
    />)
    const incrementBtn = screen.getByRole('button', { name: /increment/i })

    // Act
    await userEvent.click(incrementBtn)

    // Assert
    expect(screen.getByText('Count: 1')).toBeInTheDocument()
  })

  it('should display initial value', () => {
    // Arrange & Act
    render(<Counter initialValue = { 5 }
    />)

    // Assert
    expect(screen.getByText('Count: 5')).toBeInTheDocument()
  })
})
```

### Using screen Queries

> Testing Library priority selectors:
> - ByLabelText
> - ByPlaceholderText
> - ByText
> - ByDisplayValue
> - ByAltText
> - ByTitle
> - ByRole
> - ByTestId

Prefer queries that match user experience:

```typescript
// ✅ Good: Query by role and accessible name
screen.getByRole('button', { name: /submit/i })
screen.getByRole('textbox', { name: /email/i })

// ✅ Good: Query by label text
screen.getByLabelText('Password')

// ✅ Good: Query by displayed text
screen.getByText('Welcome to our app')

// ⚠️ Acceptable: Data-testid for elements without accessible alternatives
screen.getByTestId('special-element')

// ❌ Bad: Container queries (too implementation-focused)
screen.getByClassName('user-card')
```

### Testing Props

Verify components behave correctly with different props:

```typescript
describe('Button', () => {
  it('should render with label', () => {
    render(<Button label = "Click me"
    onClick = {()
  =>
    {
    }
  }
    />)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('should be disabled when disabled prop is true', () => {
    render(
      <Button label = "Click"
    onClick = {()
  =>
    {
    }
  }
    disabled / >
  )
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should call onClick when clicked', async () => {
    const onClick = vi.fn()
    render(<Button label = "Click"
    onClick = { onClick }
    />)

    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
```

## Hooks Testing

### Testing Hook Logic

Use `renderHook` to test hooks in isolation:

```typescript
import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useCounter } from '../src/hooks/useCounter'

describe('useCounter', () => {
  it('should initialize with provided value', () => {
    const { result } = renderHook(() => useCounter(10))

    expect(result.current.count).toBe(10)
  })

  it('should increment count', () => {
    const { result } = renderHook(() => useCounter(0))

    act(() => {
      result.current.increment()
    })

    expect(result.current.count).toBe(1)
  })
})
```

### Testing Custom Hooks with Effects

Use `waitFor` for async operations:

```typescript
import { waitFor } from '@testing-library/react'

describe('useFetch', () => {
  it('should fetch data on mount', async () => {
    const { result } = renderHook(() => useFetch('/api/data'))

    // Initially loading
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()

    // After fetch completes
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.data).toBeDefined()
    })
  })
})
```

## Error Scenarios

Always test error cases:

```typescript
describe('formatDate', () => {
  it('should throw for invalid dates', () => {
    expect(() => formatDate(new Date('invalid'))).toThrow()
  })
})

describe('UserCard', () => {
  it('should display error message when user is null', () => {
    render(<UserCard user = { null }
    />)
    expect(screen.getByText('User not found')).toBeInTheDocument()
  })
})
```

## Mocking

### Mocking Functions

Use `vi.fn()` for mock callbacks:

```typescript
import { vi } from 'vitest'

describe('Button', () => {
  it('should call callback with correct arguments', () => {
    const onClick = vi.fn()
    render(<Button label = "Save"
    onClick = { onClick }
    />)

    userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledWith(expectedArg)
  })
})
```

### Mocking Modules

Mock external dependencies:

```typescript
import { vi } from 'vitest'
import * as userApi from '../src/services/userApi'

vi.mock('../src/services/userApi')

describe('UserProfile', () => {
  it('should display user data', async () => {
    // Mock the API response
    vi.spyOn(userApi, 'getUser').mockResolvedValue({
      id: '1',
      name: 'John',
      email: 'john@example.com'
    })

    render(<UserProfile userId = "1" / >)

    await waitFor(() => {
      expect(screen.getByText('John')).toBeInTheDocument()
    })
  })
})
```

## Running Tests

```bash
# Run all tests
npm run test --workspace=@radm/web-app

# Run tests in watch mode
npm run test --workspace=@radm/web-app -- --watch

# Run specific test file
npm run test --workspace=@radm/web-app -- Button.test.tsx

# Run tests matching pattern
npm run test --workspace=@radm/web-app -- --grep "Button"

# Generate coverage report
npm run test --workspace=@radm/web-app -- --coverage
```

## Best Practices

- ✅ Test user behavior, not implementation
- ✅ One test = one observable behavior
- ✅ Keep tests focused and readable
- ✅ Use descriptive test names
- ✅ Mock external dependencies
- ✅ Test error cases
- ❌ Don't test framework internals
- ❌ Don't snapshot everything
- ❌ Avoid brittle tests tied to implementation

## Related Documentation

- [Integration Testing](./integration-testing.md)
- [TypeScript Style Guide](../code-style/typescript.md)
