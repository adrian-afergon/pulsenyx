# React Code Style Guide

## Functional Components

Always use functional components. Class components are legacy and should not be used.

```typescript
// ✅ Good: Arrow functional component
interface ButtonProps {
  label: string
  onClick: () => void
}

export const Button = ({ label, onClick }: ButtonProps) => (
  <button onClick={onClick}>{label}</button>
)

// ❌ Bad: Class component
class Button extends React.Component {
  render() {
    return <button onClick={this.props.onClick}>{this.props.label}</button>
  }
}
```

## Props Interface

Define explicit props interfaces:

```typescript
// ✅ Good: Typed props
interface UserCardProps {
  id: string
  name: string
  email: string
  isActive: boolean
  onEdit?: () => void
}

export const UserCard = ({ id, name, email, isActive, onEdit }: UserCardProps) => (
  <div>
    <h2>{name}</h2>
    <p>{email}</p>
    {isActive && <span>Active</span>}
    {onEdit && <button onClick={onEdit}>Edit</button>}
  </div>
)

// ❌ Bad: Using any or no interface
export const UserCard = (props: any) => <div>{props.name}</div>

// ❌ Bad: Using spread from parent
interface UserProps {
  user: any
}

export const UserCard = (props: UserProps) => <div>{props.user.name}</div>
```

## Component Organization

### Structure
Order component content consistently:

```typescript
// 1. Types and interfaces
interface UserCardProps {
  name: string
}

// 2. Component implementation
export const UserCard = ({ name }: UserCardProps) => {
  // 3. Hooks (state, effects)
  const [isExpanded, setIsExpanded] = useState(false)

  // 4. Event handlers
  const handleToggle = () => setIsExpanded(!isExpanded)

  // 5. JSX return
  return (
    <div>
      <h3>{name}</h3>
      <button onClick={handleToggle}>
        {isExpanded ? 'Hide' : 'Show'}
      </button>
      {isExpanded && <p>Details...</p>}
    </div>
  )
}
```

## Hooks

### useState
Use for local component state:

```typescript
// ✅ Good: Clear state management
const [count, setCount] = useState(0)
const [isLoading, setIsLoading] = useState(false)
const [items, setItems] = useState<Item[]>([])

// ❌ Bad: Too many useState calls (consider useReducer)
const [count, setCount] = useState(0)
const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState(null)
const [data, setData] = useState(null)
const [user, setUser] = useState(null)
```

### useEffect
Keep effects focused and include dependencies:

```typescript
// ✅ Good: Focused effect with dependencies
export function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    // Fetch user data when userId changes
    const fetchUser = async () => {
      const response = await fetch(`/api/users/${userId}`)
      const data = await response.json()
      setUser(data)
    }

    fetchUser()
  }, [userId]) // Dependency array is critical

  return <div>{user?.name}</div>
}

// ❌ Bad: Missing dependencies
useEffect(() => {
  fetchUser(userId) // userId is used but not in dependencies!
}, [])

// ❌ Bad: Empty dependency array fetches once, might miss updates
useEffect(() => {
  fetchUser(userId)
}, [])
```

### Custom Hooks
Extract component logic into reusable hooks:

```typescript
// ✅ Good: Custom hook
interface UseFetchResult<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

export function useFetch<T>(url: string): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(url)
        const json = await response.json()
        setData(json)
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [url])

  return { data, loading, error }
}

// Usage
export function MyComponent() {
  const { data, loading, error } = useFetch<User>('/api/user')
  
  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error.message}</p>
  return <div>{data?.name}</div>
}
```

## Event Handlers

### Naming Convention
Start with `handle` or `on`:

```typescript
// ✅ Good
const handleClick = () => { }
const handleSubmit = (e: React.FormEvent) => { }
const onUserUpdate = (user: User) => { }

// ❌ Bad
const click = () => { }
const submit = (e: React.FormEvent) => { }
const updateUser = (user: User) => { }
```

### Event Types
Use React event types:

```typescript
// ✅ Good: Proper React event types
export function Form() {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Handle form submission
  }

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    console.log(e.currentTarget)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input onChange={handleChange} />
      <button onClick={handleClick}>Submit</button>
    </form>
  )
}

// ❌ Bad: Using 'any'
const handleChange = (e: any) => { }
const handleSubmit = (e: any) => { }
```

## Conditional Rendering

Prefer ternary or logical AND over if-else in JSX:

```typescript
// ✅ Good: Ternary
{isLoading ? <p>Loading...</p> : <div>{data}</div>}

// ✅ Good: Logical AND for conditional display
{showDetails && <DetailsList />}

// ❌ Bad: if-else in JSX
{
  if (isLoading) {
    return <p>Loading...</p>
  }
  return <div>{data}</div>
}

// ❌ Bad: Unnecessary ternary with nothing
{isActive ? <span>Active</span> : null}
// Better:
{isActive && <span>Active</span>}
```

## Lists and Keys

Always provide unique, stable keys:

```typescript
// ✅ Good: Unique ID as key
export const UserList = ({ users }: { users: User[] }) => (
  <ul>
    {users.map((user) => (
      <li key={user.id}>{user.name}</li>
    ))}
  </ul>
)

// ❌ Bad: Index as key (causes bugs with dynamic lists)
{users.map((user, index) => (
  <li key={index}>{user.name}</li>
))}

// ❌ Bad: No key
{users.map((user) => (
  <li>{user.name}</li>
))}
```

## Error Boundaries

Implement error boundaries for component error handling:

```typescript
interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error boundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong: {this.state.error?.message}</div>
    }

    return this.props.children
  }
}

// Usage
<ErrorBoundary>
  <MyComponent />
</ErrorBoundary>
```

## Performance Optimization

### React Compiler
React Compiler is enabled in this project. It automatically optimizes components.

### useMemo and useCallback
Use sparingly, only for expensive computations or callbacks passed to child components:

```typescript
// ✅ Good: Memoize expensive computation
export function ComplexComponent({ data }: { data: Item[] }) {
  const sortedData = useMemo(() => {
    return data.sort((a, b) => a.value - b.value)
  }, [data])

  return <div>{sortedData.length} items</div>
}

// ✅ Good: Memoize callback passed to child
export function Parent() {
  const handleChildClick = useCallback(() => {
    console.log('Child was clicked')
  }, [])

  return <Child onClick={handleChildClick} />
}

// ❌ Bad: Overuse of useMemo
const doubled = useMemo(() => count * 2, [count])
// Better:
const doubled = count * 2
```

## Related Documentation

- [TypeScript Style Guide](./typescript.md)
- [Biome Tooling](./biome.md)
- [Testing Guide](../testing/unit-testing.md)
