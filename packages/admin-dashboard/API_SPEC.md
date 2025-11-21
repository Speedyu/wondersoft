# Admin Dashboard API Specification

This document describes the REST API and WebSocket interface required by the admin dashboard.

## Base URL

All REST endpoints are prefixed with `/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## REST API Endpoints

### Authentication

#### Login

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-123",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Error Response:** `401 Unauthorized`
```json
{
  "message": "Invalid credentials"
}
```

---

### Workstations

#### Get All Workstations

**Endpoint:** `GET /api/workstations`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "id": "ws-1",
    "name": "Workstation Alpha",
    "status": "online|offline|busy|maintenance",
    "currentSession": {
      "userId": "user-456",
      "userName": "John Doe",
      "startTime": "2024-01-15T10:30:00Z",
      "pricingMode": "hourly|daily|monthly"
    },
    "specs": {
      "cpu": "Intel Core i9-13900K",
      "gpu": "NVIDIA RTX 4090",
      "ram": "64GB DDR5",
      "storage": "2TB NVMe SSD"
    },
    "lastHeartbeat": "2024-01-15T15:45:30Z"
  }
]
```

#### Start Session

**Endpoint:** `POST /api/workstations/:id/session/start`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "userId": "user-456",
  "pricingMode": "hourly"
}
```

**Response:** `200 OK`
```json
{
  "message": "Session started successfully",
  "sessionId": "session-789"
}
```

**Error Response:** `400 Bad Request`
```json
{
  "message": "Workstation is not available"
}
```

#### Stop Session

**Endpoint:** `POST /api/workstations/:id/session/stop`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "Session stopped successfully",
  "duration": 7200,
  "cost": 15.50
}
```

#### Change Pricing Mode

**Endpoint:** `PATCH /api/workstations/:id/pricing`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "pricingMode": "daily"
}
```

**Response:** `200 OK`
```json
{
  "message": "Pricing mode updated successfully"
}
```

#### Remote Action

**Endpoint:** `POST /api/workstations/:id/action`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "action": "shutdown|reboot|screenshot"
}
```

**Response:** `200 OK`
```json
{
  "message": "Action queued successfully",
  "actionId": "action-123"
}
```

---

### Queue Management

#### Get Queue

**Endpoint:** `GET /api/queue`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
[
  {
    "id": "queue-1",
    "userId": "user-789",
    "userName": "Jane Smith",
    "email": "jane@example.com",
    "requestedAt": "2024-01-15T14:20:00Z",
    "priority": 1,
    "estimatedWaitTime": 1800,
    "status": "waiting|assigned|cancelled",
    "assignedWorkstationId": "ws-2"
  }
]
```

#### Reorder Queue Entry

**Endpoint:** `PATCH /api/queue/:id/reorder`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "position": 0
}
```

**Response:** `200 OK`
```json
{
  "message": "Queue entry reordered successfully"
}
```

#### Assign to Workstation

**Endpoint:** `POST /api/queue/:id/assign`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "workstationId": "ws-3"
}
```

**Response:** `200 OK`
```json
{
  "message": "User assigned to workstation successfully"
}
```

#### Remove from Queue

**Endpoint:** `DELETE /api/queue/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "message": "User removed from queue successfully"
}
```

---

### Logs

#### Get Logs

**Endpoint:** `GET /api/logs`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `workstationId` (optional): Filter by workstation
- `level` (optional): Filter by level (info|warning|error)
- `limit` (optional): Number of logs to return (default: 100)

**Example:** `GET /api/logs?level=error&limit=50`

**Response:** `200 OK`
```json
[
  {
    "id": "log-123",
    "timestamp": "2024-01-15T15:30:00Z",
    "workstationId": "ws-1",
    "workstationName": "Workstation Alpha",
    "userId": "user-456",
    "userName": "John Doe",
    "action": "Session started",
    "details": "User logged in successfully",
    "level": "info|warning|error"
  }
]
```

---

### Screenshots

#### Get Screenshots

**Endpoint:** `GET /api/screenshots`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `workstationId` (optional): Filter by workstation
- `limit` (optional): Number of screenshots to return (default: 50)

**Example:** `GET /api/screenshots?workstationId=ws-1&limit=20`

**Response:** `200 OK`
```json
[
  {
    "id": "screenshot-456",
    "workstationId": "ws-1",
    "workstationName": "Workstation Alpha",
    "timestamp": "2024-01-15T15:35:00Z",
    "url": "https://storage.example.com/screenshots/screenshot-456.png",
    "thumbnailUrl": "https://storage.example.com/screenshots/screenshot-456-thumb.png",
    "userId": "user-456",
    "userName": "John Doe"
  }
]
```

#### Download Screenshot

**Endpoint:** `GET /api/screenshots/:id/download`

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
- Content-Type: `image/png`
- Body: Binary image data

---

## WebSocket Interface

### Connection

**URL:** `ws://[host]:[port]/ws?token=<jwt-token>`

**Example:** `ws://localhost:8000/ws?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

### Message Format

All messages are JSON-formatted strings.

### Server → Client Messages

#### Workstation Update

Sent when a workstation's status changes.

```json
{
  "type": "workstation_update",
  "data": {
    "id": "ws-1",
    "status": "busy",
    "currentSession": {
      "userId": "user-456",
      "userName": "John Doe",
      "startTime": "2024-01-15T16:00:00Z",
      "pricingMode": "hourly"
    },
    "lastHeartbeat": "2024-01-15T16:00:05Z"
  }
}
```

#### Queue Update

Sent when the queue changes (new entry, removal, reorder).

```json
{
  "type": "queue_update",
  "data": [
    {
      "id": "queue-1",
      "userId": "user-789",
      "userName": "Jane Smith",
      "email": "jane@example.com",
      "requestedAt": "2024-01-15T14:20:00Z",
      "priority": 1,
      "estimatedWaitTime": 1500,
      "status": "waiting"
    }
  ]
}
```

#### Session Update

Sent when a session's details change (pricing mode, etc.).

```json
{
  "type": "session_update",
  "data": {
    "workstationId": "ws-1",
    "sessionData": {
      "userId": "user-456",
      "userName": "John Doe",
      "startTime": "2024-01-15T16:00:00Z",
      "pricingMode": "daily"
    }
  }
}
```

#### Screenshot Received

Sent when a new screenshot is available.

```json
{
  "type": "screenshot_received",
  "data": {
    "id": "screenshot-789",
    "workstationId": "ws-1",
    "workstationName": "Workstation Alpha",
    "timestamp": "2024-01-15T16:15:00Z",
    "url": "https://storage.example.com/screenshots/screenshot-789.png",
    "thumbnailUrl": "https://storage.example.com/screenshots/screenshot-789-thumb.png",
    "userId": "user-456",
    "userName": "John Doe"
  }
}
```

#### Log Entry

Sent when a new log entry is created.

```json
{
  "type": "log_entry",
  "data": {
    "id": "log-456",
    "timestamp": "2024-01-15T16:20:00Z",
    "workstationId": "ws-1",
    "workstationName": "Workstation Alpha",
    "userId": "user-456",
    "userName": "John Doe",
    "action": "Screenshot captured",
    "details": "Automatic screenshot at 16:20",
    "level": "info"
  }
}
```

### Client → Server Messages

The dashboard primarily receives messages. If you need to send commands via WebSocket:

```json
{
  "type": "subscribe",
  "channels": ["workstations", "queue", "logs"]
}
```

```json
{
  "type": "ping"
}
```

**Server Response:**
```json
{
  "type": "pong"
}
```

---

## Error Handling

### HTTP Error Responses

All error responses follow this format:

```json
{
  "message": "Error description",
  "code": "ERROR_CODE",
  "details": {}
}
```

### Common Status Codes

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or failed
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., workstation already busy)
- `500 Internal Server Error` - Server error

---

## Rate Limiting

Consider implementing rate limiting:

- Authentication endpoints: 5 requests per minute
- Other endpoints: 100 requests per minute
- WebSocket connections: 1 per user

Return `429 Too Many Requests` when limit is exceeded:

```json
{
  "message": "Rate limit exceeded",
  "retryAfter": 60
}
```

---

## CORS Configuration

For development, allow the admin dashboard origin:

```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization
```

For production, configure appropriate origins.

---

## Security Considerations

1. **JWT Token**: Use strong secret keys and appropriate expiration times
2. **HTTPS**: Use HTTPS in production for all communications
3. **WebSocket**: Validate token before accepting WebSocket connections
4. **Input Validation**: Validate and sanitize all input data
5. **SQL Injection**: Use parameterized queries
6. **XSS**: Sanitize output data
7. **CSRF**: Implement CSRF protection for state-changing operations
8. **Rate Limiting**: Implement rate limiting to prevent abuse

---

## Testing the API

### Using cURL

```bash
# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}'

# Get workstations
curl http://localhost:8000/api/workstations \
  -H "Authorization: Bearer <token>"

# Start session
curl -X POST http://localhost:8000/api/workstations/ws-1/session/start \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-456","pricingMode":"hourly"}'
```

### Using WebSocket Test Client

```javascript
const ws = new WebSocket('ws://localhost:8000/ws?token=<token>');

ws.onopen = () => {
  console.log('Connected');
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  console.log('Received:', message);
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};
```

---

## Example Implementation (Pseudocode)

### Express.js REST API

```javascript
const express = require('express');
const app = express();

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  // Validate credentials
  // Generate JWT token
  res.json({ token, user });
});

app.get('/api/workstations', authenticateToken, async (req, res) => {
  // Fetch workstations from database
  res.json(workstations);
});
```

### WebSocket Server

```javascript
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8000 });

wss.on('connection', (ws, req) => {
  const token = new URL(req.url, 'ws://localhost').searchParams.get('token');
  
  // Validate token
  if (!isValidToken(token)) {
    ws.close();
    return;
  }

  // Send updates to client
  const sendUpdate = (type, data) => {
    ws.send(JSON.stringify({ type, data }));
  };

  // Listen for workstation updates
  workstationEmitter.on('update', (data) => {
    sendUpdate('workstation_update', data);
  });
});
```

---

## Changelog

### Version 1.0.0
- Initial API specification
- Authentication endpoints
- Workstation management
- Queue management
- Logs and screenshots
- WebSocket real-time updates
