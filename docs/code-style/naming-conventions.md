# Naming Conventions Guide

## Overview

Consistent naming conventions improve code readability and maintainability.

## Variables and Functions

### camelCase

Use `camelCase` for variables, functions, and methods:

```typescript
// ✅ Good
const userName = 'Alice'
const isActive = true
const maxRetries = 3

function calculateTotal(): number { }
function getUserName(): string { }
const handleClick = () => { }
```

### Constants

Use `UPPER_SNAKE_CASE` for constants:

```typescript
// ✅ Good
const API_BASE_URL = 'https://api.example.com'
const MAX_RETRIES = 3
const DEFAULT_TIMEOUT_MS = 5000
const ITEMS_PER_PAGE = 20

// Context: used at module level
const MAX_USER_LENGTH = 100
```

### Do not use underscores

Avoid using underscores in variable and function names.

## Classes and Types

### PascalCase

Use `PascalCase` for classes, interfaces, types, and enums:

```typescript
// ✅ Good: Classes
class UserAccount { }
class ProductService { }
class ApiClient { }

// ✅ Good: Interfaces
interface UserProps { }
interface ApiResponse { }
interface ValidationResult { }

// ✅ Good: Type aliases
type UserId = string & { readonly __brand: 'UserId' }
type Status = 'active' | 'inactive' | 'pending'

// ✅ Good: Enums
enum UserRole {
  Admin = 'admin',
  User = 'user',
  Guest = 'guest'
}

// ❌ Bad: Using camelCase
class userAccount { }
interface userProps { }
```

## React Components

### PascalCase

React components must use `PascalCase`:

```typescript
// ✅ Good: Component names
export function UserCard() { }
export function WizardPage() { }
export function AdminPanel() { }

// ❌ Bad: Using camelCase
export function userCard() { }
export function homePage() { }
```

### Props Interfaces

Append `Props` suffix to component props interfaces:

```typescript
// ✅ Good
interface ButtonProps {
  label: string
  onClick: () => void
}

export function Button(props: ButtonProps) { }

// ✅ Alternative: Inline the interface name
export function Button({
  label,
  onClick
}: {
  label: string
  onClick: () => void
}) { }

// ❌ Bad: Generic names
interface Props { }
interface ComponentProps { }
```

## Hooks

### Camel Case with `use` Prefix

Custom hooks must start with `use`:

```typescript
// ✅ Good
function useFetch(url: string) { }
function useAuth() { }
function useLocalStorage(key: string) { }
function useDebounce(value: string, delay: number) { }

// ❌ Bad: Not starting with 'use'
function fetchData(url: string) { }
function auth() { }

// ❌ Bad: Invalid - rules of hooks won't be enforced
const myHook = () => {
  useState(0) // This hook won't be recognized
}
```

## Event Handlers

### `handle` or `on` Prefix

Start callback names with `handle` or `on`:

```typescript
// ✅ Good: handle prefix
const handleClick = () => { }
const handleSubmit = (e: React.FormEvent) => { }
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => { }

// ✅ Good: on prefix (props)
interface ButtonProps {
  onClick: () => void
  onHover?: () => void
}

// ❌ Bad
const click = () => { }
const update = () => { }
```

## File Names

### Components

PascalCase matching component name:

```typescript
// ✅ Good
Button.tsx      // exports Button component
UserCard.tsx    // exports UserCard component
WizardPage.tsx    // exports WizardPage component

// ❌ Bad
button.tsx
UserCard.component.tsx
home-page.tsx
```

### Tests

Same name as source with `.test.ts` or `.test.tsx`:

```typescript
// ✅ Good
Button.test.tsx       // tests for Button.tsx
formatters.test.ts    // tests for formatters.ts
useAuth.test.ts       // tests for useAuth.ts

// ❌ Bad
Button.spec.tsx
Button.unit.test.tsx
button.test.tsx (wrong case)
```

## URL and API

### API Paths

Use kebab-case for URL paths:

```typescript
// ✅ Good
/api/users
/api/user-profiles
/api/product-categories

// ❌ Bad
/api/Users
/api/userProfiles
/api/product_categories
```

### Query Parameters

camelCase for query parameters:

```typescript
// ✅ Good
/api/users?pageSize=10&sortBy=name

// ❌ Bad
/api/users?page_size=10&sort_by=name
```

## Database Fields

### camelCase in JavaScript

Use camelCase when accessing database fields in JavaScript:

```typescript
// ✅ Good: API/database returns snake_case, JS uses camelCase
interface User {
  id: string
  firstName: string
  lastName: string
  createdAt: Date
}

// When fetching:
const user = await fetchUser()
// Transform if API returns snake_case
const formattedUser = {
  id: user.id,
  firstName: user.first_name,
  lastName: user.last_name,
  createdAt: new Date(user.created_at)
}
```

## Boolean Variables

### `is` or `has` Prefix

Boolean variables should clearly indicate they're booleans:

```typescript
// ✅ Good
const isActive = true
const isLoading = false
const hasError = false
const isVisible = true
const canEdit = true

// ❌ Bad: Unclear
const active = true
const loading = false
const error = false
```

## Collections

### Plural or descriptive names

Use plural for collections:

```typescript
// ✅ Good
const users: User[] = []
const items: Item[] = []
const userIds: string[] = []

// ✅ Also good: descriptive maps
const userMap: Map<string, User> = new Map()
const usersByRole: Record<UserRole, User[]> = { }

// ❌ Bad
const user: User[] = []
const item: Item[] = []
```

## Acronyms

### Preserve Case for Acronyms

Treat acronyms as whole words:

```typescript
// ✅ Good
const userId: string          // not userID
const xmlParser: XmlParser    // PascalCase for interface
const httpClient: HttpClient  // not HTTPClient
const parseUrl = (url: string) => { }  // not parseURL

// ❌ Bad
const userID: string
const XMLParser
const HTTPClient
```

## Related Documentation

- [TypeScript Style Guide](./typescript.md)
- [React Style Guide](./react.md)
