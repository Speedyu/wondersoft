# Development Guide

This guide provides detailed instructions for developing and extending the workstation management system.

## Table of Contents

- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Adding New Features](#adding-new-features)
- [State Management](#state-management)
- [Styling Guidelines](#styling-guidelines)
- [Testing](#testing)
- [Backend Integration](#backend-integration)
- [Troubleshooting](#troubleshooting)

## Getting Started

### Prerequisites

Ensure you have the following installed:
- Node.js 18.x or higher
- pnpm 8.x or higher
- Git

### Initial Setup

```bash
# Clone the repository
git clone <repository-url>
cd workstation-manager

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The admin dashboard will be available at `http://localhost:3000`

### Environment Setup

Create a `.env` file in `packages/admin-dashboard/`:

```env
# WebSocket port (backend server)
VITE_WS_PORT=8000

# API base URL (optional, uses proxy by default)
VITE_API_URL=http://localhost:8000/api
```

## Project Structure

```
workstation-manager/
├── packages/
│   └── admin-dashboard/
│       ├── src/
│       │   ├── components/      # React components
│       │   │   ├── layout/      # Layout components
│       │   │   ├── workstations/# Workstation components
│       │   │   ├── queue/       # Queue components
│       │   │   ├── logs/        # Log components
│       │   │   ├── screenshots/ # Screenshot components
│       │   │   └── ui/          # Reusable UI components
│       │   ├── pages/           # Page components (routes)
│       │   ├── stores/          # Zustand state stores
│       │   ├── styles/          # Global styles
│       │   ├── tests/           # Test files
│       │   ├── App.tsx          # Main app component
│       │   └── main.tsx         # Entry point
│       ├── public/              # Static assets
│       ├── index.html           # HTML template
│       ├── vite.config.ts       # Vite configuration
│       ├── vitest.config.ts     # Test configuration
│       ├── tsconfig.json        # TypeScript config
│       └── package.json
├── package.json                 # Root package.json
├── pnpm-workspace.yaml          # pnpm workspace config
└── README.md
```

## Development Workflow

### Running the Development Server

```bash
# From root directory
pnpm dev

# Or specifically for admin-dashboard
pnpm --filter admin-dashboard dev
```

### Building for Production

```bash
# Build all packages
pnpm build

# Build admin-dashboard only
pnpm --filter admin-dashboard build
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm --filter admin-dashboard test:watch

# Run tests with coverage
pnpm test -- --coverage
```

### Linting and Type Checking

```bash
# Run ESLint
pnpm lint

# Fix ESLint issues automatically
pnpm --filter admin-dashboard lint --fix

# Type checking
pnpm --filter admin-dashboard type-check
```

## Adding New Features

### Creating a New Page

1. Create a new page component in `src/pages/`:

```tsx
// src/pages/NewFeaturePage.tsx
import { useEffect } from 'react';

export default function NewFeaturePage() {
  useEffect(() => {
    // Fetch initial data
  }, []);

  return (
    <div className="new-feature-page">
      <div className="page-header">
        <h1>New Feature</h1>
      </div>
      {/* Page content */}
    </div>
  );
}
```

2. Add the route to `App.tsx`:

```tsx
import NewFeaturePage from './pages/NewFeaturePage';

// In the Routes component:
<Route path="new-feature" element={<NewFeaturePage />} />
```

3. Add navigation link in `DashboardLayout.tsx`:

```tsx
<NavLink to="/new-feature" className="nav-link">
  <span className="nav-icon">🔧</span>
  <span>New Feature</span>
</NavLink>
```

### Creating a New Store

1. Create a new store file in `src/stores/`:

```typescript
// src/stores/newFeatureStore.ts
import { create } from 'zustand';
import { useAuthStore } from './authStore';

interface NewFeatureState {
  data: any[];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  updateData: (id: string, updates: any) => void;
}

export const useNewFeatureStore = create<NewFeatureState>((set, get) => ({
  data: [],
  loading: false,
  error: null,

  fetchData: async () => {
    set({ loading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch('/api/new-feature', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch data');
      }

      const data = await response.json();
      set({ data, loading: false });
    } catch (error) {
      set({ error: (error as Error).message, loading: false });
    }
  },

  updateData: (id: string, updates: any) => {
    set((state) => ({
      data: state.data.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  },
}));
```

2. Create tests for the store:

```typescript
// src/tests/stores/newFeatureStore.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useNewFeatureStore } from '../../stores/newFeatureStore';

describe('NewFeatureStore', () => {
  beforeEach(() => {
    useNewFeatureStore.setState({
      data: [],
      loading: false,
      error: null,
    });
    vi.clearAllMocks();
  });

  it('should initialize with default state', () => {
    const state = useNewFeatureStore.getState();
    expect(state.data).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  // Add more tests...
});
```

### Creating a New Component

1. Create the component file:

```tsx
// src/components/newFeature/NewFeatureCard.tsx
interface NewFeatureCardProps {
  data: any;
  onAction: () => void;
}

export default function NewFeatureCard({ data, onAction }: NewFeatureCardProps) {
  return (
    <div className="new-feature-card">
      <div className="card-header">
        <h3>{data.name}</h3>
      </div>
      <div className="card-body">
        {/* Card content */}
      </div>
      <div className="card-actions">
        <button onClick={onAction} className="btn-primary">
          Action
        </button>
      </div>
    </div>
  );
}
```

2. Add styles in `src/styles/index.css`:

```css
.new-feature-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius);
  padding: 1.5rem;
}
```

### Adding WebSocket Message Handlers

To handle new WebSocket message types:

1. Update the `WebSocketMessage` type in `websocketStore.ts`:

```typescript
type WebSocketMessage =
  | { type: 'workstation_update'; data: any }
  | { type: 'queue_update'; data: any }
  | { type: 'new_message_type'; data: any }; // Add new type
```

2. Handle the message in your component or store:

```typescript
useEffect(() => {
  const unsubscribe = useWebSocketStore.subscribe((state) => {
    state.onMessage((message) => {
      if (message.type === 'new_message_type') {
        // Handle the message
        updateLocalState(message.data);
      }
    });
  });

  return unsubscribe;
}, []);
```

## State Management

### Zustand Store Patterns

#### Basic Store

```typescript
import { create } from 'zustand';

interface Store {
  count: number;
  increment: () => void;
  decrement: () => void;
}

export const useStore = create<Store>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
}));
```

#### Store with Persistence

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create<Store>()(
  persist(
    (set) => ({
      // Store implementation
    }),
    {
      name: 'store-name',
      partialize: (state) => ({
        // Only persist specific fields
        field1: state.field1,
      }),
    }
  )
);
```

#### Async Actions

```typescript
fetchData: async () => {
  set({ loading: true, error: null });
  try {
    const response = await fetch('/api/data');
    const data = await response.json();
    set({ data, loading: false });
  } catch (error) {
    set({ error: (error as Error).message, loading: false });
  }
}
```

### Using Stores in Components

```tsx
import { useStore } from '../stores/store';

function Component() {
  // Select only needed state
  const data = useStore((state) => state.data);
  const fetchData = useStore((state) => state.fetchData);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return <div>{data.map(/* ... */)}</div>;
}
```

## Styling Guidelines

### CSS Variables

Use CSS variables defined in `src/styles/index.css`:

```css
.my-component {
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius);
}
```

### Button Classes

- `.btn-primary` - Primary action button
- `.btn-secondary` - Secondary action button
- `.btn-danger` - Destructive action button
- `.btn-text` - Text-only button
- `.btn-sm` - Small button variant
- `.btn-icon` - Icon button

### Status Classes

- `.status-online` - Online status
- `.status-busy` - Busy status
- `.status-offline` - Offline status
- `.status-maintenance` - Maintenance status

### Responsive Design

Use mobile-first approach:

```css
.component {
  /* Mobile styles */
  display: flex;
  flex-direction: column;
}

@media (min-width: 768px) {
  .component {
    /* Desktop styles */
    flex-direction: row;
  }
}
```

## Testing

### Writing Component Tests

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Component from '../Component';

describe('Component', () => {
  it('renders correctly', () => {
    render(<Component />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  it('handles user interaction', () => {
    render(<Component />);
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(screen.getByText('Updated Text')).toBeInTheDocument();
  });
});
```

### Writing Store Tests

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from '../stores/store';

describe('Store', () => {
  beforeEach(() => {
    useStore.setState({ /* reset state */ });
  });

  it('updates state correctly', () => {
    const { increment } = useStore.getState();
    increment();
    expect(useStore.getState().count).toBe(1);
  });
});
```

### Testing with Mock Data

```typescript
const mockData = {
  id: '1',
  name: 'Test Item',
};

global.fetch = vi.fn().mockResolvedValue({
  ok: true,
  json: async () => mockData,
} as Response);
```

## Backend Integration

### Setting Up a Mock Backend

For development without a backend, create a mock server:

```javascript
// mock-server.js
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/auth/login', (req, res) => {
  res.json({
    token: 'mock-token',
    user: { id: '1', email: req.body.email, role: 'admin' }
  });
});

app.get('/api/workstations', (req, res) => {
  res.json([
    {
      id: 'ws-1',
      name: 'Mock Workstation',
      status: 'online',
      specs: { cpu: 'Mock CPU', gpu: 'Mock GPU', ram: '32GB', storage: '1TB' },
      lastHeartbeat: new Date().toISOString()
    }
  ]);
});

app.listen(8000, () => {
  console.log('Mock server running on port 8000');
});
```

Run with: `node mock-server.js`

### WebSocket Mock

```javascript
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8000, path: '/ws' });

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  // Send periodic updates
  setInterval(() => {
    ws.send(JSON.stringify({
      type: 'workstation_update',
      data: { id: 'ws-1', status: 'online' }
    }));
  }, 5000);
});
```

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use a different port
VITE_PORT=3001 pnpm dev
```

#### WebSocket Connection Failed

1. Check that backend server is running
2. Verify WebSocket URL in `.env`
3. Check browser console for errors
4. Ensure token is valid

#### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Clear build cache
rm -rf packages/admin-dashboard/dist
```

#### TypeScript Errors

```bash
# Restart TypeScript server in your editor
# Or run type check manually
pnpm --filter admin-dashboard type-check
```

### Debug Mode

Enable debug logging:

```typescript
// In your store or component
const DEBUG = import.meta.env.DEV;

if (DEBUG) {
  console.log('Debug info:', data);
}
```

### Browser DevTools

- **React DevTools**: Install browser extension to inspect component tree
- **Network Tab**: Monitor API requests and WebSocket messages
- **Console**: Check for errors and warnings
- **Application Tab**: Inspect localStorage for persisted state

## Best Practices

1. **Component Size**: Keep components small and focused
2. **State Management**: Use Zustand for global state, local state for UI-only state
3. **Type Safety**: Always define TypeScript interfaces
4. **Error Handling**: Always handle errors and show user feedback
5. **Loading States**: Show loading indicators during async operations
6. **Accessibility**: Use semantic HTML and ARIA attributes
7. **Performance**: Use React.memo() and useMemo() when needed
8. **Testing**: Write tests for critical functionality
9. **Documentation**: Document complex logic and API integrations
10. **Code Style**: Follow existing patterns and conventions

## Contributing

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes and commit: `git commit -m "Add my feature"`
3. Write tests for your changes
4. Ensure all tests pass: `pnpm test`
5. Push to the branch: `git push origin feature/my-feature`
6. Create a pull request

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Vitest Documentation](https://vitest.dev)
- [React Router Documentation](https://reactrouter.com)
