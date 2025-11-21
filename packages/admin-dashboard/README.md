# Admin Dashboard

A lightweight, modern admin dashboard for managing workstation resources, queues, and monitoring system activities in real-time.

## Features

- 🔐 **Authentication**: Secure login with JWT token storage
- 🔌 **Real-time Updates**: WebSocket connection for live data synchronization
- 🖥️ **Workstation Management**: Monitor and control workstations with live status updates
- ⏱️ **Session Management**: Track active sessions with live timers and pricing modes
- 📋 **Queue Management**: View and manage user queues with drag-and-drop reordering
- 📝 **Usage Logs**: Real-time log viewing with filtering capabilities
- 📷 **Screenshot Management**: View, preview, and download screenshots from workstations
- 🎨 **Responsive Design**: Mobile-friendly interface that works on all devices
- 🔔 **Toast Notifications**: User-friendly error and success notifications
- ✅ **Type-Safe**: Built with TypeScript for better developer experience

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **Routing**: React Router v6
- **State Management**: Zustand with persistence
- **Styling**: Custom CSS with CSS variables
- **Testing**: Vitest + React Testing Library
- **Date Utilities**: date-fns
- **WebSocket**: Native WebSocket API

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### Installation

```bash
# Install dependencies from the root directory
pnpm install
```

### Development

```bash
# Start the development server
pnpm dev

# Or from the root directory
pnpm --filter admin-dashboard dev
```

The application will be available at `http://localhost:3000`

### Building for Production

```bash
# Build the application
pnpm build

# Preview the production build
pnpm preview
```

### Testing

```bash
# Run tests
pnpm test

# Run tests in watch mode
pnpm test:watch
```

### Linting

```bash
# Run ESLint
pnpm lint

# Type checking
pnpm type-check
```

## Project Structure

```
packages/admin-dashboard/
├── src/
│   ├── components/          # React components
│   │   ├── layout/         # Layout components (Sidebar, Header)
│   │   ├── workstations/   # Workstation-related components
│   │   ├── queue/          # Queue management components
│   │   ├── logs/           # Log viewing components
│   │   ├── screenshots/    # Screenshot components
│   │   └── ui/             # Reusable UI components
│   ├── pages/              # Page components
│   │   ├── LoginPage.tsx
│   │   ├── WorkstationsPage.tsx
│   │   ├── QueuePage.tsx
│   │   ├── LogsPage.tsx
│   │   └── ScreenshotsPage.tsx
│   ├── stores/             # Zustand stores
│   │   ├── authStore.ts
│   │   ├── websocketStore.ts
│   │   ├── workstationStore.ts
│   │   ├── queueStore.ts
│   │   ├── logStore.ts
│   │   └── toastStore.ts
│   ├── styles/             # CSS styles
│   │   └── index.css
│   ├── tests/              # Test files
│   │   ├── setup.ts
│   │   └── stores/
│   ├── App.tsx             # Main App component
│   └── main.tsx            # Application entry point
├── index.html              # HTML template
├── vite.config.ts          # Vite configuration
├── vitest.config.ts        # Vitest configuration
├── tsconfig.json           # TypeScript configuration
└── package.json
```

## Backend Integration

The admin dashboard expects the following backend endpoints and WebSocket events:

### REST API Endpoints

#### Authentication
- `POST /api/auth/login` - User login
  - Request: `{ email: string, password: string }`
  - Response: `{ token: string, user: { id, email, role } }`

#### Workstations
- `GET /api/workstations` - Fetch all workstations
- `POST /api/workstations/:id/session/start` - Start a session
  - Body: `{ userId: string, pricingMode: string }`
- `POST /api/workstations/:id/session/stop` - Stop a session
- `PATCH /api/workstations/:id/pricing` - Change pricing mode
  - Body: `{ pricingMode: string }`
- `POST /api/workstations/:id/action` - Remote actions
  - Body: `{ action: 'shutdown' | 'reboot' | 'screenshot' }`

#### Queue Management
- `GET /api/queue` - Fetch queue entries
- `PATCH /api/queue/:id/reorder` - Reorder queue entry
  - Body: `{ position: number }`
- `POST /api/queue/:id/assign` - Assign user to workstation
  - Body: `{ workstationId: string }`
- `DELETE /api/queue/:id` - Remove from queue

#### Logs
- `GET /api/logs` - Fetch usage logs
  - Query params: `workstationId`, `level`, `limit`

#### Screenshots
- `GET /api/screenshots` - Fetch screenshots
  - Query params: `workstationId`, `limit`
- `GET /api/screenshots/:id/download` - Download screenshot

### WebSocket Connection

Connect to: `ws://[host]:[port]/ws?token=[jwt-token]`

#### WebSocket Message Types

**Incoming Messages (Server → Client):**

```typescript
// Workstation status update
{
  type: 'workstation_update',
  data: {
    id: string,
    status: 'online' | 'offline' | 'busy' | 'maintenance',
    currentSession?: { ... },
    ...
  }
}

// Queue update
{
  type: 'queue_update',
  data: QueueEntry[]
}

// Session update
{
  type: 'session_update',
  data: {
    workstationId: string,
    sessionData: { ... }
  }
}

// New screenshot received
{
  type: 'screenshot_received',
  data: {
    id: string,
    workstationId: string,
    url: string,
    thumbnailUrl: string,
    ...
  }
}

// New log entry
{
  type: 'log_entry',
  data: {
    id: string,
    timestamp: string,
    workstationId: string,
    action: string,
    level: 'info' | 'warning' | 'error',
    ...
  }
}
```

## Configuration

### Environment Variables

Create a `.env` file in the package root:

```env
# WebSocket configuration
VITE_WS_PORT=8000

# API base URL (optional, defaults to /api via proxy)
VITE_API_URL=http://localhost:8000/api
```

### Vite Proxy Configuration

The Vite dev server is configured to proxy API requests to `http://localhost:8000`. Update `vite.config.ts` to change the target server:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    },
  },
}
```

## Authentication Flow

1. User enters credentials on the login page
2. Application sends POST request to `/api/auth/login`
3. On success, JWT token is stored in localStorage via Zustand persist middleware
4. Token is included in all subsequent API requests via `Authorization: Bearer [token]` header
5. Token is also used to establish WebSocket connection
6. On logout, token is cleared and WebSocket connection is closed

## WebSocket Connection Management

- Connection is established automatically after successful login
- Reconnection attempts with exponential backoff (max 5 attempts)
- Connection status is displayed in the sidebar footer
- Connection is closed automatically on logout

## State Management

The application uses Zustand for state management with the following stores:

- **authStore**: User authentication state (persisted)
- **websocketStore**: WebSocket connection and message handling
- **workstationStore**: Workstation data and actions
- **queueStore**: Queue management
- **logStore**: Logs and screenshots
- **toastStore**: Toast notifications

## Styling

The application uses custom CSS with CSS variables for theming. Key features:

- Responsive design with mobile-first approach
- CSS Grid and Flexbox layouts
- Smooth transitions and animations
- Toast notifications with slide-in animation
- Modal overlays
- Status badges and indicators

To customize the theme, modify CSS variables in `src/styles/index.css`:

```css
:root {
  --color-primary: #3b82f6;
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-danger: #ef4444;
  /* ... */
}
```

## Testing

Tests are written using Vitest and cover critical functionality:

- Store logic (auth, workstation, queue, toast)
- Component rendering and interactions
- WebSocket message handling
- API integration

Run tests with:

```bash
pnpm test           # Run once
pnpm test:watch     # Watch mode
```

## Security Considerations

1. **Token Storage**: JWT tokens are stored in localStorage via Zustand persistence
2. **API Requests**: All requests include Authorization header with JWT token
3. **WebSocket**: Token is passed as query parameter for WebSocket authentication
4. **HTTPS**: Use HTTPS in production for secure communication
5. **Content Security Policy**: Configure appropriate CSP headers on the server

## Performance Optimization

- Code splitting with React Router
- Lazy loading of images in screenshot grid
- Debounced search and filter inputs
- Memoized components where appropriate
- Efficient WebSocket message handling
- Optimized re-renders with Zustand selectors

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation as needed
4. Ensure all tests pass before submitting

## License

See the main LICENSE file in the repository root.
