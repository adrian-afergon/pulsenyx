# Testing Templates Reference

Complete testing templates for the RADM project. Use these as starting points for new tests.

## Component Test Template

For React components in `packages/web-app/src/components/`

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '../src/components/Button'

describe('Button', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
  })

  it('should render with label', () => {
    // Arrange
    const label = 'Click me'

    // Act
    render(<Button label={label} onClick={() => {}} />)

    // Assert
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('should call onClick when clicked', async () => {
    // Arrange
    const onClick = vi.fn()
    render(<Button label="Click" onClick={onClick} />)

    // Act
    await user.click(screen.getByText('Click'))

    // Assert
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('should be disabled when disabled prop is true', () => {
    // Arrange & Act
    render(<Button label="Click" onClick={() => {}} disabled={true} />)

    // Assert
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('should apply variant styling', () => {
    // Arrange & Act
    render(
      <Button
        label="Primary"
        onClick={() => {}}
        variant="primary"
      />
    )

    // Assert
    expect(screen.getByRole('button')).toHaveClass('button-primary')
  })
})
```

---

## Hook Test Template

For custom hooks in `packages/web-app/src/hooks/`

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useFetch } from '../src/hooks/useFetch'

describe('useFetch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should initialize with loading state', () => {
    // Arrange & Act
    const { result } = renderHook(() => useFetch('https://api.example.com/data'))

    // Assert
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('should fetch data successfully', async () => {
    // Arrange
    const mockData = { id: 1, name: 'Test' }
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockData),
      })
    )

    // Act
    const { result } = renderHook(() => useFetch('https://api.example.com/data'))

    // Assert - loading
    expect(result.current.loading).toBe(true)

    // Assert - after fetch
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.data).toEqual(mockData)
      expect(result.current.error).toBeNull()
    })
  })

  it('should handle fetch errors', async () => {
    // Arrange
    const errorMessage = 'Network error'
    global.fetch = vi.fn(() =>
      Promise.reject(new Error(errorMessage))
    )

    // Act
    const { result } = renderHook(() => useFetch('https://api.example.com/data'))

    // Assert
    await waitFor(() => {
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBeDefined()
      expect(result.current.error?.message).toBe(errorMessage)
    })
  })

  it('should refetch data when url changes', async () => {
    // Arrange
    const mockData1 = { id: 1 }
    const mockData2 = { id: 2 }

    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockData1),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockData2),
      })

    // Act
    const { result, rerender } = renderHook(
      ({ url }) => useFetch(url),
      { initialProps: { url: 'https://api.example.com/data1' } }
    )

    await waitFor(() => {
      expect(result.current.data).toEqual(mockData1)
    })

    rerender({ url: 'https://api.example.com/data2' })

    // Assert
    await waitFor(() => {
      expect(result.current.data).toEqual(mockData2)
    })
  })
})
```

## Mocking Patterns

### Mocking External API

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import * as userApi from '../src/services/userApi'
import { getUser } from '../src/services/userApi'

describe('User API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // Approach 1: Mock entire module
  vi.mock('../src/services/userApi')

  it('should call API with correct parameters', async () => {
    // Arrange
    vi.mocked(getUser).mockResolvedValue({
      id: '1',
      name: 'John',
      email: 'john@example.com',
    })

    // Act
    const result = await getUser('1')

    // Assert
    expect(getUser).toHaveBeenCalledWith('1')
    expect(result.name).toBe('John')
  })
})
```

### Mocking Specific Functions

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import * as userApi from '../src/services/userApi'

describe('User Service with Spies', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should handle API responses', async () => {
    // Arrange
    vi.spyOn(userApi, 'getUser').mockResolvedValue({
      id: '1',
      name: 'Jane',
      email: 'jane@example.com',
    })

    // Act
    const result = await userApi.getUser('1')

    // Assert
    expect(result.name).toBe('Jane')
    expect(userApi.getUser).toHaveBeenCalledWith('1')
  })

  it('should handle API errors', async () => {
    // Arrange
    vi.spyOn(userApi, 'getUser').mockRejectedValue(
      new Error('API Error')
    )

    // Act & Assert
    await expect(userApi.getUser('1')).rejects.toThrow('API Error')
  })
})
```

### Mocking React Context

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { UserProvider } from '../src/context/UserContext'
import { useUser } from '../src/hooks/useUser'

describe('User Context Integration', () => {
  const mockUser = {
    id: '1',
    name: 'John',
    email: 'john@example.com',
  }

  const TestComponent = () => {
    const { user } = useUser()
    return <div>{user?.name}</div>
  }

  it('should provide user from context', () => {
    // Arrange
    vi.spyOn(UserContext, 'useUser').mockReturnValue({
      user: mockUser,
      setUser: vi.fn(),
    })

    // Act
    render(
      <UserProvider>
        <TestComponent />
      </UserProvider>
    )

    // Assert
    expect(screen.getByText('John')).toBeInTheDocument()
  })
})
```

---

## Integration Test Template

For testing multiple components together in `packages/web-app/tests/integration/`

```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WizardPage } from '../src/pages/WizardPage'

describe('WizardPage Integration', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
  })

  it('should load and display user list', async () => {
    // Arrange
    vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve([
          { id: '1', name: 'User 1' },
          { id: '2', name: 'User 2' },
        ]),
    } as Response)

    // Act
    render(<WizardPage / >)

    // Assert - loading
    expect(screen.getByText(/loading/i)).toBeInTheDocument()

    // Assert - data loaded
    await waitFor(() => {
      expect(screen.getByText('User 1')).toBeInTheDocument()
      expect(screen.getByText('User 2')).toBeInTheDocument()
    })
  })

  it('should handle user interactions', async () => {
    // Arrange
    render(<WizardPage / >)
    await waitFor(() => {
      expect(screen.getByText('User 1')).toBeInTheDocument()
    })

    // Act
    await user.click(screen.getByText('User 1'))

    // Assert
    expect(screen.getByText(/user details/i)).toBeInTheDocument()
  })

  it('should display error message on API failure', async () => {
    // Arrange
    vi.spyOn(global, 'fetch').mockRejectedValue(
      new Error('API Error')
    )

    // Act
    render(<WizardPage / >)

    // Assert
    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument()
    })
  })
})
```

---

## Snapshot Testing Template

Use sparingly - only for stable UI structures.

```typescript
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Card } from '../src/components/Card'

describe('Card Snapshot', () => {
  it('should match snapshot', () => {
    // Arrange & Act
    const { container } = render(
      <Card title="Test" description="Test description" />
    )

    // Assert
    expect(container.firstChild).toMatchSnapshot()
  })
})
```

---

## Testing Best Practices

### DO ✅

- Test user behavior, not implementation
- One observable behavior per test
- Use data-testid for elements without text
- Mock external APIs and services
- Test error states and edge cases
- Clear test names describing what is tested
- Use AAA pattern (Arrange, Act, Assert)

### DON'T ❌

- Snapshot test everything
- Test React library internals
- Write brittle tests tied to implementation details
- Test state directly; test observable behavior
- Use `waitFor` without specific conditions
- Mock more than necessary
