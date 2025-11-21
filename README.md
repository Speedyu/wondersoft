# Workstation Management System

A comprehensive system for managing workstation resources with an admin dashboard for monitoring, control, and real-time updates.

## Project Structure

This is a monorepo containing:

- **packages/admin-dashboard**: React-based admin dashboard for workstation management

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### Installation

```bash
# Install pnpm if you don't have it
npm install -g pnpm

# Install dependencies
pnpm install
```

### Development

```bash
# Start the admin dashboard in development mode
pnpm dev
```

The admin dashboard will be available at `http://localhost:3000`

### Building

```bash
# Build all packages
pnpm build
```

### Testing

```bash
# Run all tests
pnpm test
```

## Packages

### Admin Dashboard

A modern, real-time admin dashboard for managing workstations, queues, and monitoring system activities.

**Features:**
- Real-time workstation monitoring via WebSocket
- Session management with live timers
- Queue management with reordering capabilities
- Usage logs viewing and filtering
- Screenshot management and preview
- Responsive design for mobile and desktop

**Documentation:** See [packages/admin-dashboard/README.md](./packages/admin-dashboard/README.md)

**Quick Commands:**
```bash
# Development
pnpm --filter admin-dashboard dev

# Build
pnpm --filter admin-dashboard build

# Test
pnpm --filter admin-dashboard test

# Lint
pnpm --filter admin-dashboard lint
```

## Backend Requirements

The admin dashboard requires a backend server that implements:

1. **REST API Endpoints** for:
   - Authentication (`/api/auth/login`)
   - Workstation management (`/api/workstations/*`)
   - Queue management (`/api/queue/*`)
   - Logs (`/api/logs`)
   - Screenshots (`/api/screenshots/*`)

2. **WebSocket Server** at `/ws` for real-time updates:
   - Workstation status changes
   - Queue updates
   - New log entries
   - Screenshot notifications

See the admin dashboard README for detailed API specifications.

## Architecture

```
┌─────────────────────────────────────────────┐
│          Admin Dashboard (React)            │
│  - Workstation monitoring                   │
│  - Session management                       │
│  - Queue management                         │
│  - Logs & Screenshots                       │
└───────────────┬─────────────────────────────┘
                │
                │ REST API + WebSocket
                │
┌───────────────▼─────────────────────────────┐
│         Backend Server (Your Impl)          │
│  - Authentication                           │
│  - Workstation control                      │
│  - Queue management                         │
│  - Data storage                             │
│  - WebSocket broadcasts                     │
└───────────────┬─────────────────────────────┘
                │
                │ Control & Monitor
                │
┌───────────────▼─────────────────────────────┐
│          Workstation Clients                │
│  - Report status                            │
│  - Execute commands                         │
│  - Send screenshots                         │
└─────────────────────────────────────────────┘
```

## Development Workflow

1. **Start the admin dashboard:**
   ```bash
   pnpm dev
   ```

2. **Implement backend server** (not included in this repo)
   - Follow the API specification in the admin dashboard README
   - Implement WebSocket server for real-time updates
   - Run backend server on port 8000 (or configure proxy)

3. **Test the integration:**
   - Login via the dashboard
   - Monitor WebSocket connection status
   - Test CRUD operations
   - Verify real-time updates

## Configuration

### Admin Dashboard

Create `packages/admin-dashboard/.env`:

```env
VITE_WS_PORT=8000
VITE_API_URL=http://localhost:8000/api
```

### Backend Server

Your backend should listen on port 8000 (or configure the Vite proxy accordingly).

## Scripts

From the root directory:

```bash
pnpm dev      # Start development server
pnpm build    # Build all packages
pnpm test     # Run all tests
pnpm lint     # Lint all packages
pnpm preview  # Preview production build
```

## Technologies

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite 5
- **State Management**: Zustand
- **Routing**: React Router v6
- **Testing**: Vitest + React Testing Library
- **Package Manager**: pnpm (workspaces)

## Features

### Real-time Updates
- Live workstation status monitoring
- Active session timers
- Queue position updates
- New log entries streaming
- Screenshot notifications

### Workstation Management
- View all workstations with specs
- Monitor online/offline/busy status
- Start/stop sessions
- Change pricing modes (hourly/daily/monthly)
- Remote actions (shutdown, reboot, screenshot)

### Queue Management
- View waiting users
- Reorder queue positions
- Assign users to workstations
- Remove users from queue
- Estimated wait times

### Logs & Monitoring
- Real-time log streaming
- Filter by level (info/warning/error)
- Filter by workstation
- Usage history

### Screenshot Management
- View screenshots from workstations
- Full-size preview modal
- Download screenshots
- Timestamp and user information

## Security

- JWT-based authentication
- Secure token storage
- HTTPS recommended for production
- WebSocket authentication via token
- Authorization headers on all API requests

## Deployment

### Admin Dashboard

```bash
# Build for production
cd packages/admin-dashboard
pnpm build

# The dist/ folder contains the production build
# Serve it with any static file server
```

### Hosting Options

- **Vercel/Netlify**: Deploy the admin dashboard as a static site
- **Docker**: Containerize the application
- **Traditional Hosting**: Serve the `dist/` folder with nginx/apache

## Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation
4. Ensure all tests pass

## License

See the LICENSE file in the repository root.

## Support

For issues and questions:
1. Check the admin dashboard README for detailed documentation
2. Review the API specification
3. Check the example WebSocket messages
4. Open an issue with reproduction steps

## Roadmap

- [ ] Add user management interface
- [ ] Implement analytics dashboard
- [ ] Add export functionality for logs
- [ ] Implement role-based access control
- [ ] Add workstation health metrics
- [ ] Create mobile app version
- [ ] Add dark mode theme
- [ ] Implement advanced filtering and search
- [ ] Add batch operations
- [ ] Create workstation templates

## Version History

### 1.0.0 (Initial Release)
- Admin dashboard with workstation management
- Real-time WebSocket updates
- Queue management system
- Logs and screenshot viewing
- Responsive design
- Comprehensive documentation
