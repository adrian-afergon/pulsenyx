# Integration Testing Guide

## Overview
Integration tests verify that multiple components work together correctly to achieve a user workflow.

## Test Location Strategy

### Integration Tests in `/tests` Directory
**Integration tests go in a separate `/tests/integration/` directory** because they test multiple features and workflows working together, not individual components.

**Structure:**
```
tests/
├── integration/
│   ├── auth.integration.test.tsx           # Auth workflow
│   ├── userRegistration.integration.test.tsx # Registration flow
│   ├── checkout.integration.test.tsx       # E-commerce flow
│   └── fixtures/
│       └── mockData.ts                     # Shared test data
```

**Contrast with Unit Tests:**
- Unit tests → co-located with source (e.g., `src/Button.test.tsx`)
- Integration tests → in `/tests/integration/` directory

See [Unit Testing](./unit-testing.md) for co-located unit tests.

## Integration vs Unit Tests

| Aspect | Unit Tests | Integration Tests |
|--------|-----------|-------------------|
| **Scope** | Single function/component | Multiple components/features |
| **Dependencies** | Mocked | Real (or closely simulated) |
| **Speed** | Fast | Slower |
| **Coverage** | Broad (many tests) | Focused (fewer tests) |
| **Location** | Co-located with source | `/tests/integration/` |
| **Example** | Button renders correctly | Form submits and displays success |

## Testing User Workflows

Integration tests verify complete user journeys:

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { App } from '../src/App'

describe('User Registration Flow', () => {
  it('should complete user registration and show success message', async () => {
    // Arrange
    render(<App />)
    const user = userEvent.setup()

    // Act: Fill form
    const emailInput = screen.getByLabelText('Email')
    const passwordInput = screen.getByLabelText('Password')
    const submitBtn = screen.getByRole('button', { name: /register/i })

    await user.type(emailInput, 'test@example.com')
    await user.type(passwordInput, 'SecurePass123!')
    await user.click(submitBtn)

    // Assert: Verify success state
    await waitFor(() => {
      expect(screen.getByText('Registration successful!')).toBeInTheDocument()
    })

    // Assert: Verify navigation to dashboard
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument()
  })

  it('should show validation error for invalid email', async () => {
    render(<App />)
    const user = userEvent.setup()

    const emailInput = screen.getByLabelText('Email')
    const submitBtn = screen.getByRole('button', { name: /register/i })

    await user.type(emailInput, 'not-an-email')
    await user.click(submitBtn)

    expect(screen.getByText('Invalid email format')).toBeInTheDocument()
  })
})
```

## Testing Page Interactions

### Multi-step Workflows
Test complete user journeys across multiple pages/components:

```typescript
describe('Shopping Cart Flow', () => {
  it('should add product to cart and checkout', async () => {
    const user = userEvent.setup()
    render(<Shop />)

    // Step 1: Find and add product
    const productCard = screen.getByRole('heading', { name: /blue shirt/i })
    const addBtn = within(productCard.closest('div')).getByRole(
      'button',
      { name: /add to cart/i }
    )
    await user.click(addBtn)

    // Step 2: Verify product added
    expect(screen.getByText('Items in cart: 1')).toBeInTheDocument()

    // Step 3: Go to cart
    const cartLink = screen.getByRole('link', { name: /view cart/i })
    await user.click(cartLink)

    // Step 4: Verify cart contents
    expect(screen.getByText('Blue Shirt')).toBeInTheDocument()
    expect(screen.getByText('$29.99')).toBeInTheDocument()

    // Step 5: Checkout
    const checkoutBtn = screen.getByRole('button', { name: /checkout/i })
    await user.click(checkoutBtn)

    // Step 6: Verify order confirmation
    await waitFor(() => {
      expect(screen.getByText('Order placed successfully!')).toBeInTheDocument()
    })
  })
})
```

## Mocking API Calls

### Using Mock Server
Mock API responses for integration tests:

```typescript
import { vi } from 'vitest'
import { rest } from 'msw'
import { setupServer } from 'msw/node'

// Setup mock server
const server = setupServer(
  rest.get('/api/products', (req, res, ctx) => {
    return res(
      ctx.json([
        { id: '1', name: 'Product A', price: 29.99 },
        { id: '2', name: 'Product B', price: 49.99 }
      ])
    )
  })
)

beforeAll(() => server.listen())
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('Product List Integration', () => {
  it('should load and display products', async () => {
    render(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Product A')).toBeInTheDocument()
      expect(screen.getByText('Product B')).toBeInTheDocument()
    })
  })

  it('should handle API error', async () => {
    server.use(
      rest.get('/api/products', (req, res, ctx) => {
        return res(ctx.status(500), ctx.json({ error: 'Server error' }))
      })
    )

    render(<ProductList />)

    await waitFor(() => {
      expect(screen.getByText('Failed to load products')).toBeInTheDocument()
    })
  })
})
```

## Form Interactions

### Complete Form Flow
Test form submission and validation:

```typescript
describe('Login Form Integration', () => {
  it('should submit form and redirect on success', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    // Fill form
    await user.type(
      screen.getByLabelText('Email'),
      'user@example.com'
    )
    await user.type(
      screen.getByLabelText('Password'),
      'password123'
    )

    // Submit
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    // Wait for success
    await waitFor(() => {
      expect(window.location.pathname).toBe('/dashboard')
    })
  })

  it('should show errors for missing fields', async () => {
    const user = userEvent.setup()
    render(<LoginPage />)

    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })
})
```

## Async Operations

### Waiting for Async Updates
Use `waitFor` for operations that take time:

```typescript
describe('Data Loading Integration', () => {
  it('should show loading state then data', async () => {
    render(<DataDashboard />)

    // Step 1: Verify loading state
    expect(screen.getByText('Loading...')).toBeInTheDocument()

    // Step 2: Wait for data
    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
    })

    // Step 3: Verify data displayed
    expect(screen.getByText('Data loaded')).toBeInTheDocument()
  })
})
```

## Best Practices

- ✅ Test complete user workflows
- ✅ Use realistic test data
- ✅ Mock external APIs
- ✅ Test error scenarios
- ✅ Keep tests focused on user perspective
- ✅ Use meaningful assertions
- ❌ Don't test implementation details
- ❌ Don't create brittle tests
- ❌ Avoid slow, flaky tests

## Performance Considerations

Integration tests are slower than unit tests:
- Mock expensive operations
- Test critical user paths
- Run in parallel when possible
- Consider timeouts for CI/CD pipelines

```bash
# Run integration tests only
npm run test --workspace=@radm/web-app -- integration

# Run with timeout
npm run test --workspace=@radm/web-app -- --testTimeout=10000
```

## Related Documentation

- [Unit Testing](./unit-testing.md)
- [Project Structure](../project-structure.md)
